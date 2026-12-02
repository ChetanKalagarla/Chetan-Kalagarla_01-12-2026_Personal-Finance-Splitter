from unittest.mock import patch, MagicMock
from pydantic import SecretStr
from app.services.gemini_service import generate_financial_advice


def test_missing_api_key():
    with patch("app.services.gemini_service.settings") as settings:
        settings.GEMINI_API_KEY = None

        result = generate_financial_advice("budgeting")

        assert result["mode"] == "fallback"
        assert result["model"] is None
        assert result["answer"]


@patch("app.services.gemini_service.genai.Client")
def test_successful_gemini_response(mock_client):
    with patch("app.services.gemini_service.settings") as settings:
        settings.GEMINI_API_KEY = SecretStr("test-key")
        settings.GEMINI_MODEL = "test-model"

        response = MagicMock()
        response.text = "Create a monthly budget."

        mock_client.return_value.models.generate_content.return_value = response

        result = generate_financial_advice("budgeting")

        assert result["mode"] == "gemini"
        assert result["model"] == "test-model"
        assert result["answer"] == "Create a monthly budget."


@patch("app.services.gemini_service.genai.Client")
def test_provider_failure(mock_client):
    with patch("app.services.gemini_service.settings") as settings:
        settings.GEMINI_API_KEY = SecretStr("test-key")
        settings.GEMINI_MODEL = "test-model"

        mock_client.return_value.models.generate_content.side_effect = RuntimeError(
            "Provider unavailable"
        )

        result = generate_financial_advice("budgeting")

        assert result["mode"] == "fallback"
        assert result["model"] is None
        assert result["answer"]


@patch("app.services.gemini_service.genai.Client")
def test_empty_ai_response(mock_client):
    with patch("app.services.gemini_service.settings") as settings:
        settings.GEMINI_API_KEY = SecretStr("test-key")
        settings.GEMINI_MODEL = "test-model"

        response = MagicMock()
        response.text = ""

        mock_client.return_value.models.generate_content.return_value = response

        result = generate_financial_advice("budgeting")

        assert result["mode"] == "fallback"


@patch("app.services.gemini_service.genai.Client")
def test_provider_timeout(mock_client):
    with patch("app.services.gemini_service.settings") as settings:
        settings.GEMINI_API_KEY = SecretStr("test-key")
        settings.GEMINI_MODEL = "test-model"

        mock_client.return_value.models.generate_content.side_effect = TimeoutError()

        result = generate_financial_advice("saving money")

        assert result["mode"] == "fallback"
        assert result["answer"]
