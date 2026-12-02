import logging

from google import genai
from google.genai import types

from app.core.config import settings

logger = logging.getLogger(__name__)


def generate_financial_advice(topic: str) -> dict:
    if not settings.GEMINI_API_KEY:
        return {
            "answer": "AI advice is currently unavailable.",
            "mode": "fallback",
            "model": None
        }

    try:
        client = genai.Client(
            api_key=settings.GEMINI_API_KEY.get_secret_value(),
            http_options=types.HttpOptions(timeout=15000)
        )

        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=f"Provide general educational guidance about {topic}.",
            config=types.GenerateContentConfig(
                system_instruction=(
                    "You are SplitMate AI, a helpful financial "
                    "education assistant. Focus on budgeting, "
                    "shared expenses, saving and debt management. "
                    "Use simple language and INR where appropriate. "
                    "Never invent personal financial records. "
                    "Do not claim to execute payments. "
                    "Keep responses concise and practical."
                ),
                temperature=0.3,
                max_output_tokens=600
            )
        )

        if not response.text:
            raise ValueError("Empty AI response")

        return {
            "answer": response.text,
            "mode": "gemini",
            "model": settings.GEMINI_MODEL
        }

    except Exception as exc:
        logger.warning(
            "Gemini request failed: %s",
            type(exc).__name__
        )

        return {
            "answer": (
                "AI advice is temporarily unavailable. "
                "Track your expenses, review your spending "
                "categories and settle outstanding balances."
            ),
            "mode": "fallback",
            "model": None
        }
