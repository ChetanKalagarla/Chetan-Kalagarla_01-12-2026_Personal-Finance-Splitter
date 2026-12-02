from decimal import Decimal


def number(value):
    return Decimal(str(value or 0))


def currency(value):
    return f"INR {number(value):,.2f}"


def generate_insights(report):
    summary = report["summary"]

    total = number(summary["total_group_expenses"])
    personal = number(summary["personal_spending"])
    owed = number(summary["you_owe"])
    receivable = number(summary["you_are_owed"])
    average = number(summary["average_monthly_spending"])

    categories = report.get("category_breakdown", [])
    monthly = report.get("monthly_spending", [])

    insights = []

    def add(title, message, recommendation, severity, category):
        insights.append({
            "title": title,
            "message": message,
            "recommendation": recommendation,
            "severity": severity,
            "category": category
        })

    if total == 0:
        add(
            "Start tracking expenses",
            "No group expenses have been recorded.",
            "Record expenses to unlock financial insights.",
            "info",
            "general"
        )

    if total > 0 and categories:
        highest = max(
            categories,
            key=lambda item: number(item["amount"])
        )

        amount = number(highest["amount"])
        percentage = amount / total * 100

        if percentage >= 50:
            add(
                "High category concentration",
                f"{highest['name']} represents "
                f"{percentage:.1f}% of group spending.",
                "Review this category for optional expenses.",
                "warning",
                "spending"
            )
        else:
            add(
                "Top spending category",
                f"{highest['name']} is your groups' "
                "largest spending category.",
                "Monitor this category regularly.",
                "info",
                "spending"
            )

    if owed > 0:
        add(
            "Outstanding payments",
            f"You owe {currency(owed)} across your groups.",
            "Review pending payments and settle when affordable.",
            "warning",
            "settlement"
        )

    if receivable > 0:
        add(
            "Money to receive",
            f"You are owed {currency(receivable)}.",
            "Review outstanding settlements with group members.",
            "info",
            "settlement"
        )

    if owed == 0 and receivable == 0 and total > 0:
        add(
            "All balances settled",
            "You have no outstanding group balances.",
            "Continue tracking expenses regularly.",
            "success",
            "settlement"
        )

    if personal > 0:
        add(
            "Personal expense summary",
            f"Your allocated expense share is "
            f"{currency(personal)}.",
            "Review your personal share separately from "
            "total group spending.",
            "info",
            "personal"
        )

    if len(monthly) >= 2:
        current = number(monthly[-1]["amount"])
        previous = number(monthly[-2]["amount"])

        if previous > 0:
            change = (current - previous) / previous * 100

            if change > 25:
                add(
                    "Monthly spending increase",
                    f"Current month group spending is "
                    f"{change:.1f}% higher than last month.",
                    "Review recent expenses for unusual costs.",
                    "warning",
                    "trend"
                )

        elif current > 0:
            add(
                "New monthly spending activity",
                f"Current month spending is {currency(current)}.",
                "Continue recording expenses to establish "
                "a reliable spending history.",
                "info",
                "trend"
            )

    active_months = sum(
        1 for item in monthly
        if number(item["amount"]) > 0
    )

    suggested_target = None

    if active_months >= 3 and average > 0:
        suggested_target = round(average * Decimal("0.90"), 2)

        add(
            "Suggested group spending target",
            f"Six-month average group spending is "
            f"{currency(average)}.",
            f"Consider a group spending target of "
            f"{currency(suggested_target)} if practical.",
            "info",
            "budget"
        )
    elif total > 0:
        add(
            "Building your spending history",
            "There is insufficient monthly spending history "
            "for a reliable budget recommendation.",
            "Record expenses across more months.",
            "info",
            "budget"
        )

    return {
        "engine": "SplitMate Financial Intelligence",
        "mode": "rule_based",
        "insight_count": len(insights),
        "summary": {
            "total_group_spending": total,
            "personal_spending": personal,
            "you_owe": owed,
            "you_are_owed": receivable,
            "average_monthly_spending": average,
            "suggested_group_spending_target": suggested_target
        },
        "insights": insights
    }
