import logging
from uuid import UUID
from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from postgrest.exceptions import APIError

from app.core.database import get_admin_supabase
from app.core.security import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/expenses",
    tags=["Expenses"]
)


class CreateExpenseRequest(BaseModel):
    group_id: UUID
    paid_by: UUID
    category_id: UUID
    title: str = Field(min_length=1, max_length=150)
    description: str | None = Field(default=None, max_length=500)
    amount: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2
    )
    expense_date: date

    @field_validator("title")
    @classmethod
    def validate_title(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Expense title is required")
        return value


@router.get("/categories")
def get_categories(user=Depends(get_current_user)):
    try:
        supabase = get_admin_supabase()

        categories = (
            supabase.table("categories")
            .select("id,name,color")
            .order("name")
            .execute()
        ).data

        return {"categories": categories}

    except APIError as exc:
        logger.error("Category retrieval failed: %s", exc.code)
        raise HTTPException(500, "Unable to retrieve categories")


@router.post("", status_code=201)
def create_expense(
    data: CreateExpenseRequest,
    user=Depends(get_current_user)
):
    try:
        supabase = get_admin_supabase()

        response = supabase.rpc(
            "create_split_expense",
            {
                "p_group_id": str(data.group_id),
                "p_user_id": str(user.id),
                "p_paid_by": str(data.paid_by),
                "p_category_id": str(data.category_id),
                "p_title": data.title,
                "p_description": data.description,
                "p_amount": str(data.amount),
                "p_expense_date": data.expense_date.isoformat()
            }
        ).execute()

        return {
            "message": "Expense created and split successfully",
            "expense_id": response.data
        }

    except APIError as exc:
        logger.error("Expense creation failed: %s", exc.code)

        if exc.code == "42501":
            raise HTTPException(403, "Access denied")

        if exc.code in ("P0001", "23503", "23514"):
            raise HTTPException(400, "Invalid expense details")

        raise HTTPException(500, "Unable to create expense")


@router.get("")
def get_expenses(user=Depends(get_current_user)):
    try:
        supabase = get_admin_supabase()

        memberships = (
            supabase.table("group_members")
            .select("group_id")
            .eq("user_id", str(user.id))
            .execute()
        ).data

        group_ids = [
            member["group_id"]
            for member in memberships
        ]

        if not group_ids:
            return {"expenses": [], "count": 0}

        expenses = (
            supabase.table("expenses")
            .select("*")
            .in_("group_id", group_ids)
            .order("expense_date", desc=True)
            .execute()
        ).data

        return {
            "expenses": expenses,
            "count": len(expenses)
        }

    except APIError as exc:
        logger.error("Expense retrieval failed: %s", exc.code)
        raise HTTPException(500, "Unable to retrieve expenses")


@router.get("/{expense_id}/splits")
def get_expense_splits(
    expense_id: UUID,
    user=Depends(get_current_user)
):
    try:
        supabase = get_admin_supabase()

        memberships = (
            supabase.table("group_members")
            .select("group_id")
            .eq("user_id", str(user.id))
            .execute()
        ).data

        group_ids = [
            member["group_id"]
            for member in memberships
        ]

        if not group_ids:
            raise HTTPException(404, "Expense not found")

        expense = (
            supabase.table("expenses")
            .select("id,group_id")
            .eq("id", str(expense_id))
            .in_("group_id", group_ids)
            .limit(1)
            .execute()
        ).data

        if not expense:
            raise HTTPException(404, "Expense not found")

        splits = (
            supabase.table("expense_splits")
            .select("id,user_id,amount")
            .eq("expense_id", str(expense_id))
            .eq("group_id", expense[0]["group_id"])
            .order("user_id")
            .execute()
        ).data

        return {
            "expense_id": str(expense_id),
            "splits": splits,
            "count": len(splits)
        }

    except APIError as exc:
        logger.error("Split retrieval failed: %s", exc.code)
        raise HTTPException(500, "Unable to retrieve expense splits")
