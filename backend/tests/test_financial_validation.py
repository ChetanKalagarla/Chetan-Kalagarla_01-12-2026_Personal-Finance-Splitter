import pytest
from decimal import Decimal
from pydantic import ValidationError
from app.api.routes.expenses import CreateExpenseRequest
from app.api.routes.settlements import CreateSettlementRequest


GROUP_ID = "11111111-1111-4111-8111-111111111111"
USER_ID = "22222222-2222-4222-8222-222222222222"
CATEGORY_ID = "33333333-3333-4333-8333-333333333333"


def expense_data():
    return {
        "group_id": GROUP_ID,
        "paid_by": USER_ID,
        "category_id": CATEGORY_ID,
        "title": "Test Expense",
        "description": "Automated test",
        "amount": "500.50",
        "expense_date": "2026-12-02"
    }


def settlement_data():
    return {
        "group_id": GROUP_ID,
        "to_user": USER_ID,
        "amount": "150.50"
    }


def test_valid_expense():
    expense = CreateExpenseRequest(**expense_data())
    assert expense.amount == Decimal("500.50")


@pytest.mark.parametrize("amount", [
    "0", "-100", "10.123", "10000000000.00", "NaN", "Infinity"
])
def test_invalid_expense_amount(amount):
    data = expense_data()
    data["amount"] = amount

    with pytest.raises(ValidationError):
        CreateExpenseRequest(**data)


def test_empty_expense_title():
    data = expense_data()
    data["title"] = ""

    with pytest.raises(ValidationError):
        CreateExpenseRequest(**data)


def test_invalid_expense_group():
    data = expense_data()
    data["group_id"] = "invalid-id"

    with pytest.raises(ValidationError):
        CreateExpenseRequest(**data)


def test_invalid_expense_date():
    data = expense_data()
    data["expense_date"] = "invalid-date"

    with pytest.raises(ValidationError):
        CreateExpenseRequest(**data)


def test_missing_expense_amount():
    data = expense_data()
    del data["amount"]

    with pytest.raises(ValidationError):
        CreateExpenseRequest(**data)


def test_valid_settlement():
    settlement = CreateSettlementRequest(**settlement_data())
    assert settlement.amount == Decimal("150.50")


@pytest.mark.parametrize("amount", [
    "0", "-100", "10.123", "10000000000.00", "NaN", "Infinity"
])
def test_invalid_settlement_amount(amount):
    data = settlement_data()
    data["amount"] = amount

    with pytest.raises(ValidationError):
        CreateSettlementRequest(**data)


def test_invalid_settlement_receiver():
    data = settlement_data()
    data["to_user"] = "invalid-id"

    with pytest.raises(ValidationError):
        CreateSettlementRequest(**data)


def test_missing_settlement_amount():
    data = settlement_data()
    del data["amount"]

    with pytest.raises(ValidationError):
        CreateSettlementRequest(**data)
