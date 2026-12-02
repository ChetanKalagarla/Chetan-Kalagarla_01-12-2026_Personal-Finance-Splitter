import logging
from datetime import datetime
from zoneinfo import ZoneInfo
from decimal import Decimal
from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException
from postgrest.exceptions import APIError

from app.core.database import get_admin_supabase
from app.core.security import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"]
)


def money(value):
    return Decimal(str(value or 0))


def fetch_all(query_factory):
    rows = []
    page_size = 500
    offset = 0

    while True:
        batch = (
            query_factory()
            .range(offset, offset + page_size - 1)
            .execute()
        ).data or []

        rows.extend(batch)

        if len(batch) < page_size:
            return rows

        offset += page_size


@router.get("")
def get_dashboard(user=Depends(get_current_user)):
    try:
        supabase = get_admin_supabase()
        user_id = str(user.id)

        today = datetime.now(ZoneInfo("Asia/Kolkata")).date()
        current_month = today.strftime("%Y-%m")

        months = []

        for offset in range(5, -1, -1):
            index = today.year * 12 + today.month - 1 - offset
            year, month = divmod(index, 12)

            month_date = today.replace(
                year=year,
                month=month + 1,
                day=1
            )

            months.append({
                "key": month_date.strftime("%Y-%m"),
                "month": month_date.strftime("%b"),
                "amount": Decimal("0")
            })

        memberships = fetch_all(
            lambda: supabase.table("group_members")
            .select("group_id,role")
            .eq("user_id", user_id)
            .order("group_id")
        )

        groups = []
        expenses = []
        members = []
        categories = []

        for membership in memberships:
            group_id = membership["group_id"]

            group_rows = (
                supabase.table("groups")
                .select("id,name,created_by")
                .eq("id", group_id)
                .execute()
            ).data or []

            groups.extend(group_rows)

            expenses.extend(fetch_all(
                lambda: supabase.table("expenses")
                .select("*")
                .eq("group_id", group_id)
                .order("id")
            ))

            members.extend(fetch_all(
                lambda: supabase.table("group_members")
                .select("group_id,user_id")
                .eq("group_id", group_id)
                .order("user_id")
            ))

        if groups:
            categories = fetch_all(
                lambda: supabase.table("categories")
                .select("id,name,color")
                .order("id")
            )

        group_map = {
            group["id"]: group["name"]
            for group in groups
        }

        category_map = {
            category["id"]: category
            for category in categories
        }

        total_expenses = Decimal("0")
        total_paid = Decimal("0")
        total_share = Decimal("0")
        total_owe = Decimal("0")
        total_receive = Decimal("0")
        monthly_expenses = Decimal("0")
        monthly_transactions = 0
        groups_with_debt = 0
        groups_with_credit = 0

        category_totals = defaultdict(Decimal)

        for expense in expenses:
            amount = money(expense["amount"])
            total_expenses += amount

            expense_month = str(
                expense["expense_date"]
            )[:7]

            if expense_month == current_month:
                monthly_expenses += amount
                monthly_transactions += 1

            for month in months:
                if month["key"] == expense_month:
                    month["amount"] += amount
                    break

            category_totals[
                expense.get("category_id")
            ] += amount

        for group in groups:
            group_id = group["id"]

            balances = fetch_all(
                lambda: supabase.rpc(
                    "calculate_group_balances",
                    {
                        "p_group_id": group_id,
                        "p_user_id": user_id
                    }
                ).order("user_id")
            )

            for balance in balances:
                if str(balance["user_id"]) != user_id:
                    continue

                total_paid += money(
                    balance["total_paid"]
                )

                total_share += money(
                    balance["total_share"]
                )

                net = money(balance["net_balance"])

                if net < 0:
                    total_owe += abs(net)
                    groups_with_debt += 1

                elif net > 0:
                    total_receive += net
                    groups_with_credit += 1

        category_breakdown = []

        for category_id, amount in category_totals.items():
            category = category_map.get(category_id, {})

            percentage = (
                amount / total_expenses * 100
                if total_expenses > 0
                else Decimal("0")
            )

            category_breakdown.append({
                "name": category.get("name", "Other"),
                "amount": amount,
                "percentage": round(percentage, 2),
                "color": category.get("color", "#7C3AED")
            })

        category_breakdown.sort(
            key=lambda item: item["amount"],
            reverse=True
        )

        expenses.sort(
            key=lambda item: (
                str(item.get("expense_date", "")),
                str(item.get("created_at", "")),
                str(item["id"])
            ),
            reverse=True
        )

        recent_transactions = []

        for expense in expenses[:5]:
            category = category_map.get(
                expense.get("category_id"),
                {}
            )

            recent_transactions.append({
                "id": expense["id"],
                "title": expense["title"],
                "group": group_map.get(
                    expense["group_id"], "Group"
                ),
                "date": expense["expense_date"],
                "amount": money(expense["amount"]),
                "category": category.get("name", "Other"),
                "paid_by_you": (
                    str(expense["paid_by"]) == user_id
                )
            })

        return {
            "summary": {
                "total_group_expenses": total_expenses,
                "total_paid": total_paid,
                "personal_spending": total_share,
                "you_owe": total_owe,
                "you_are_owed": total_receive,
                "net_balance": total_receive - total_owe,
                "active_groups": len(groups),
                "groups_managed": sum(
                    1 for group in groups
                    if str(group["created_by"]) == user_id
                ),
                "total_members": len({
                    member["user_id"]
                    for member in members
                }),
                "total_transactions": len(expenses),
                "monthly_transactions": monthly_transactions,
                "monthly_expenses": monthly_expenses,
                "groups_with_debt": groups_with_debt,
                "groups_with_credit": groups_with_credit
            },
            "monthly_spending": months,
            "category_breakdown": category_breakdown,
            "recent_transactions": recent_transactions,
            "period": today.strftime("%B %Y")
        }

    except APIError as exc:
        logger.error("Dashboard database error: %s", exc.code)

        if exc.code == "42501":
            raise HTTPException(403, "Access denied")

        raise HTTPException(
            500,
            "Unable to retrieve dashboard data"
        )
