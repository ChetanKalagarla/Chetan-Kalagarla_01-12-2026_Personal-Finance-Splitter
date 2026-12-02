from decimal import Decimal
from app.services.ai_service import generate_insights, number, currency


def sample_report():
    return {
        "summary": {
            "total_group_expenses": 1900,
            "personal_spending": 950,
            "you_owe": 0,
            "you_are_owed": 150,
            "average_monthly_spending": 316.67
        },
        "category_breakdown": [
            {
                "name": "Food & Dining",
                "amount": 1600,
                "percentage": 84.21
            },
            {
                "name": "Other",
                "amount": 300,
                "percentage": 15.79
            }
        ],
        "monthly_spending": [
            {"month": "Jul", "amount": 0},
            {"month": "Aug", "amount": 0},
            {"month": "Sep", "amount": 0},
            {"month": "Oct", "amount": 0},
            {"month": "Nov", "amount": 0},
            {"month": "Dec", "amount": 1900}
        ]
    }


def test_decimal_conversion():
    assert number("150.50") == Decimal("150.50")


def test_empty_number():
    assert number(None) == Decimal("0")


def test_currency_format():
    assert currency(1900) == "INR 1,900.00"


def test_rule_based_engine():
    result = generate_insights(sample_report())
    assert result["mode"] == "rule_based"


def test_total_spending():
    result = generate_insights(sample_report())
    assert result["summary"]["total_group_spending"] == 1900


def test_personal_spending():
    result = generate_insights(sample_report())
    assert result["summary"]["personal_spending"] == 950


def test_receivable_amount():
    result = generate_insights(sample_report())
    assert result["summary"]["you_are_owed"] == 150


def test_outstanding_debt():
    report = sample_report()
    report["summary"]["you_owe"] = 350

    result = generate_insights(report)
    assert result["summary"]["you_owe"] == 350


def test_insight_count():
    result = generate_insights(sample_report())
    assert result["insight_count"] == len(result["insights"])
    assert result["insight_count"] > 0


def test_insight_structure():
    result = generate_insights(sample_report())

    for insight in result["insights"]:
        assert "title" in insight
        assert "message" in insight
        assert "recommendation" in insight
        assert "severity" in insight
        assert "category" in insight


def test_insufficient_spending_history():
    result = generate_insights(sample_report())
    assert result["summary"]["suggested_group_spending_target"] is None


def test_empty_financial_records():
    report = sample_report()

    for key in report["summary"]:
        report["summary"][key] = 0

    report["category_breakdown"] = []
    report["monthly_spending"] = []

    result = generate_insights(report)

    assert result["summary"]["total_group_spending"] == 0
    assert result["insight_count"] > 0
