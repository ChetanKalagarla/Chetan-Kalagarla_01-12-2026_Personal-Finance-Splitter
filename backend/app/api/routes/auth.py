from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr, Field
from supabase_auth.errors import AuthApiError

from app.core.database import get_supabase

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


@router.post("/register", status_code=201)
def register(data: RegisterRequest):
    try:
        supabase = get_supabase()

        response = supabase.auth.sign_up({
            "email": data.email,
            "password": data.password,
            "options": {
                "data": {
                    "full_name": data.full_name
                }
            }
        })

        if response.user is None:
            raise HTTPException(
                status_code=400,
                detail="Registration unsuccessful"
            )

        return {
            "message": "Registration request accepted. Check your email for confirmation if required.",
            "email_confirmation_required": response.session is None
        }

    except AuthApiError:
        raise HTTPException(
            status_code=400,
            detail="Unable to register. Check your details."
        )


@router.post("/login")
def login(data: LoginRequest):
    try:
        supabase = get_supabase()

        response = supabase.auth.sign_in_with_password({
            "email": data.email,
            "password": data.password
        })

        if not response.session or not response.user:
            raise HTTPException(
                status_code=401,
                detail="Login failed"
            )

        return {
            "message": "Login successful",
            "access_token": response.session.access_token,
            "refresh_token": response.session.refresh_token,
            "token_type": "bearer",
            "user": {
                "id": response.user.id,
                "email": response.user.email,
                "full_name": response.user.user_metadata.get(
                    "full_name", ""
                )
            }
        }

    except AuthApiError:
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials or email not confirmed"
        )
from fastapi import Depends
from app.core.security import get_current_user
from app.core.database import get_admin_supabase


@router.get("/me")
def get_my_profile(user=Depends(get_current_user)):
    response = (
        get_admin_supabase()
        .table("profiles")
        .select("id,full_name,avatar_url,created_at")
        .eq("id", str(user.id))
        .limit(1)
        .execute()
    )

    if not response.data:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return {
        "email": user.email,
        "profile": response.data[0]
    }
