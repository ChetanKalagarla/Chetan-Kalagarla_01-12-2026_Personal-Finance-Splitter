import logging

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from postgrest.exceptions import APIError

from app.core.database import get_admin_supabase
from app.core.security import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/groups",
    tags=["Groups"]
)


class CreateGroupRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    description: str | None = Field(
        default=None,
        max_length=500
    )

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Group name cannot be empty")

        return value


@router.post("", status_code=201)
def create_group(
    data: CreateGroupRequest,
    user=Depends(get_current_user)
):
    try:
        supabase = get_admin_supabase()

        response = supabase.rpc(
            "create_expense_group",
            {
                "p_name": data.name,
                "p_description": data.description,
                "p_user_id": str(user.id)
            }
        ).execute()

        return {
            "message": "Group created successfully",
            "group": response.data
        }

    except APIError as exc:
        logger.error("Group creation failed: %s", exc.code)

        raise HTTPException(
            status_code=500,
            detail="Unable to create group"
        )


@router.get("")
def get_groups(user=Depends(get_current_user)):
    try:
        supabase = get_admin_supabase()

        memberships = (
            supabase.table("group_members")
            .select("group_id,role")
            .eq("user_id", str(user.id))
            .execute()
        ).data

        if not memberships:
            return {"groups": [], "count": 0}

        group_ids = [
            member["group_id"]
            for member in memberships
        ]

        roles = {
            member["group_id"]: member["role"]
            for member in memberships
        }

        groups = (
            supabase.table("groups")
            .select("id,name,description,created_by,created_at")
            .in_("id", group_ids)
            .order("created_at", desc=True)
            .execute()
        ).data

        for group in groups:
            group["role"] = roles[group["id"]]

        return {
            "groups": groups,
            "count": len(groups)
        }

    except APIError as exc:
        logger.error("Group retrieval failed: %s", exc.code)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve groups"
        )

from uuid import UUID
from pydantic import EmailStr


class AddMemberRequest(BaseModel):
    email: EmailStr


@router.get("/{group_id}/members")
def get_group_members(
    group_id: UUID,
    user=Depends(get_current_user)
):
    try:
        supabase = get_admin_supabase()

        membership = (
            supabase.table("group_members")
            .select("role")
            .eq("group_id", str(group_id))
            .eq("user_id", str(user.id))
            .limit(1)
            .execute()
        ).data

        if not membership:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

        members = (
            supabase.table("group_members")
            .select("user_id,role,joined_at,profiles(full_name,avatar_url)")
            .eq("group_id", str(group_id))
            .order("joined_at")
            .execute()
        ).data

        return {
            "members": members,
            "count": len(members)
        }

    except APIError as exc:
        logger.error("Member retrieval failed: %s", exc.code)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve group members"
        )


@router.post("/{group_id}/members", status_code=201)
def add_group_member(
    group_id: UUID,
    data: AddMemberRequest,
    user=Depends(get_current_user)
):
    try:
        supabase = get_admin_supabase()

        response = supabase.rpc(
            "add_expense_group_member",
            {
                "p_group_id": str(group_id),
                "p_admin_id": str(user.id),
                "p_email": str(data.email)
            }
        ).execute()

        result = response.data

        if result == "forbidden":
            raise HTTPException(
                status_code=403,
                detail="Only group admins can add members"
            )

        if result == "user_not_found":
            raise HTTPException(
                status_code=404,
                detail="Eligible registered user not found"
            )

        if result == "already_member":
            raise HTTPException(
                status_code=409,
                detail="User is already a group member"
            )

        if result != "success":
            raise HTTPException(
                status_code=500,
                detail="Unable to add member"
            )

        return {
            "message": "Member added successfully"
        }

    except APIError as exc:
        logger.error("Member creation failed: %s", exc.code)

        raise HTTPException(
            status_code=500,
            detail="Unable to add group member"
        )
