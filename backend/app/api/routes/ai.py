from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.security import get_current_user
from app.core.rate_limiter import enforce_chat_rate_limit
from app.api.routes.reports import get_reports
from app.services.ai_service import generate_insights
from app.services.gemini_service import generate_financial_advice

router = APIRouter(
    prefix="/api/ai",
    tags=["Smart Finance AI"]
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)


@router.get("/insights")
def get_insights(user=Depends(get_current_user)):
    report = get_reports(user=user)
    return generate_insights(report)


def money(value):
    return f"INR {float(value or 0):,.2f}"


@router.post("/chat")
def chat(request: ChatRequest, user=Depends(enforce_chat_rate_limit)):
    question = request.message.strip().lower()

    report = get_reports(user=user)
    summary = report["summary"]

    answer = None

    if any(x in question for x in [
        "owed", "receive", "receivable"
    ]):
        answer = (
            f"You are owed {money(summary['you_are_owed'])} "
            "across your groups."
        )

    elif any(x in question for x in [
        "owe", "outstanding", "debt", "balance"
    ]):
        answer = (
            f"You owe {money(summary['you_owe'])}. "
            f"You are owed {money(summary['you_are_owed'])}. "
            f"Your net balance is "
            f"{money(summary['net_balance'])}."
        )

    elif any(x in question for x in [
        "category", "categories", "highest"
    ]):
        categories = report.get("category_breakdown", [])

        if categories:
            highest = max(
                categories,
                key=lambda item: float(item["amount"])
            )

            answer = (
                f"Your highest group spending category is "
                f"{highest['name']}, with total expenses of "
                f"{money(highest['amount'])}."
            )
        else:
            answer = "You do not have any recorded expenses yet."

    elif any(x in question for x in [
        "monthly", "this month"
    ]):
        answer = (
            "Your groups have recorded expenses of "
            f"{money(summary['monthly_expenses'])} "
            "this month."
        )

    elif any(x in question for x in [
        "personal", "my share", "my spending"
    ]):
        answer = (
            f"Your total personal expense share is "
            f"{money(summary['personal_spending'])}."
        )

    elif any(x in question for x in [
        "total", "expense", "spent", "spending"
    ]) and not any(x in question for x in [
        "reduce", "save", "tips", "budget", "advice"
    ]):
        answer = (
            f"Your groups have total expenses of "
            f"{money(summary['total_group_expenses'])}. "
            f"Your personal share is "
            f"{money(summary['personal_spending'])}."
        )

    if answer is not None:
        return {
            "answer": answer,
            "mode": "live_data",
            "model": None
        }

    if any(x in question for x in [
        "save", "saving", "reduce", "budget", "tips", "advice"
    ]):
        return generate_financial_advice(
            "budgeting and reducing everyday expenses"
        )

    if any(x in question for x in [
        "split", "settlement", "payment"
    ]):
        return generate_financial_advice(
            "managing shared expenses and settlements"
        )

    return {
        "answer": (
            "I can help you understand your expenses, "
            "personal spending, outstanding balances, "
            "highest spending categories and budgeting. "
            "What would you like to know?"
        ),
        "mode": "local",
        "model": None
    }

