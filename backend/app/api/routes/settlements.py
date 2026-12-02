import logging
from uuid import UUID
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from postgrest.exceptions import APIError

from app.core.database import get_admin_supabase
from app.core.security import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/settlements",
    tags=["Settlements"]
)


class CreateSettlementRequest(BaseModel):
    group_id: UUID
    to_user: UUID
    amount: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2
    )


def handle_database_error(exc):
    logger.error("Settlement database error: %s", exc.code)

    if exc.code == "42501":
        raise HTTPException(403, "Access denied")

    if exc.code == "P0001":
        raise HTTPException(400, exc.message)

    if exc.code in ("23503", "23514"):
        raise HTTPException(400, "Invalid settlement details")

    raise HTTPException(500, "Settlement operation failed")


@router.get("/balances/{group_id}")
def get_balances(
    group_id: UUID,
    user=Depends(get_current_user)
):
    try:
        supabase = get_admin_supabase()

        response = supabase.rpc(
            "calculate_group_balances",
            {
                "p_group_id": str(group_id),
                "p_user_id": str(user.id)
            }
        ).execute()

        return {
            "group_id": str(group_id),
            "balances": response.data
        }

    except APIError as exc:
        handle_database_error(exc)


@router.get("/debts/{group_id}")
def get_debts(
    group_id: UUID,
    user=Depends(get_current_user)
):
    try:
        supabase = get_admin_supabase()

        response = supabase.rpc(
            "simplify_group_debts",
            {
                "p_group_id": str(group_id),
                "p_user_id": str(user.id)
            }
        ).execute()

        return {
            "group_id": str(group_id),
            "debts": response.data
        }

    except APIError as exc:
        handle_database_error(exc)


@router.get("")
def get_settlements(user=Depends(get_current_user)):
    try:
        supabase = get_admin_supabase()

        memberships = (
            supabase.table("group_members")
            .select("group_id")
            .eq("user_id", str(user.id))
            .execute()
        ).data

        group_ids = [
            item["group_id"]
            for item in memberships
        ]

        if not group_ids:
            return {
                "settlements": [],
                "count": 0
            }

        settlements = (
            supabase.table("settlements")
            .select("*")
            .in_("group_id", group_ids)
            .order("created_at", desc=True)
            .execute()
        ).data

        return {
            "settlements": settlements,
            "count": len(settlements)
        }

    except APIError as exc:
        handle_database_error(exc)


@router.post("", status_code=201)
def create_settlement(
    data: CreateSettlementRequest,
    user=Depends(get_current_user)
):
    try:
        supabase = get_admin_supabase()

        response = supabase.rpc(
            "record_group_settlement",
            {
                "p_group_id": str(data.group_id),
                "p_user_id": str(user.id),
                "p_to_user": str(data.to_user),
                "p_amount": str(data.amount)
            }
        ).execute()

        return {
            "message": "Settlement recorded successfully",
            "settlement_id": response.data,
            "status": "pending"
        }

    except APIError as exc:
        handle_database_error(exc)


@router.post("/{settlement_id}/confirm")
def confirm_settlement(
    settlement_id: UUID,
    user=Depends(get_current_user)
):
    try:
        supabase = get_admin_supabase()

        response = supabase.rpc(
            "confirm_group_settlement",
            {
                "p_settlement_id": str(settlement_id),
                "p_user_id": str(user.id)
            }
        ).execute()

        return {
            "message": "Settlement confirmed successfully",
            "settlement_id": response.data,
            "status": "completed"
        }

    except APIError as exc:
        handle_database_error(exc)
