import logging
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from postgrest.exceptions import APIError

from app.core.database import get_admin_supabase
from app.core.security import get_current_user
from app.api.routes.dashboard import get_dashboard, fetch_all, money

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/reports",
    tags=["Reports"]
)


@router.get("")
def get_reports(user=Depends(get_current_user)):
    try:
        dashboard = get_dashboard(user=user)
        supabase = get_admin_supabase()
        user_id = str(user.id)

        memberships = fetch_all(
            lambda: supabase.table("group_members")
            .select("group_id")
            .eq("user_id", user_id)
            .order("group_id")
        )

        group_breakdown = []

        for membership in memberships:
            group_id = membership["group_id"]

            groups = (
                supabase.table("groups")
                .select("id,name")
                .eq("id", group_id)
                .execute()
            ).data or []

            if not groups:
                continue

            expenses = fetch_all(
                lambda: supabase.table("expenses")
                .select("id,amount")
                .eq("group_id", group_id)
                .order("id")
            )

            amount = sum(
                (money(item["amount"]) for item in expenses),
                Decimal("0")
            )

            group_breakdown.append({
                "id": group_id,
                "name": groups[0]["name"],
                "amount": amount,
                "transactions": len(expenses)
            })

        group_breakdown.sort(
            key=lambda item: item["amount"],
            reverse=True
        )

        monthly_spending = dashboard["monthly_spending"]
        category_breakdown = dashboard["category_breakdown"]

        six_month_total = sum(
            (money(item["amount"]) for item in monthly_spending),
            Decimal("0")
        )

        average_monthly = (
            six_month_total / len(monthly_spending)
            if monthly_spending
            else Decimal("0")
        )

        highest_category = (
            category_breakdown[0]
            if category_breakdown
            else None
        )

        highest_group = (
            group_breakdown[0]
            if group_breakdown
            and group_breakdown[0]["amount"] > 0
            else None
        )

        return {
            "summary": {
                **dashboard["summary"],
                "six_month_total": six_month_total,
                "average_monthly_spending": round(
                    average_monthly, 2
                ),
                "highest_category": highest_category,
                "highest_group": highest_group
            },
            "monthly_spending": monthly_spending,
            "category_breakdown": category_breakdown,
            "group_breakdown": group_breakdown,
            "period": {
                "from": monthly_spending[0]["key"],
                "to": monthly_spending[-1]["key"]
            }
        }

    except APIError as exc:
        logger.error("Reports database error: %s", exc.code)

        if exc.code == "42501":
            raise HTTPException(403, "Access denied")

        raise HTTPException(
            500,
            "Unable to retrieve reports"
        )
