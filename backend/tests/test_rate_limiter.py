import pytest
from unittest.mock import patch
from fastapi import HTTPException
from app.core.rate_limiter import ChatRateLimiter


@pytest.fixture
def limiter():
    return ChatRateLimiter()


def test_first_request_allowed(limiter):
    limiter.check("user-1")


def test_five_requests_allowed(limiter):
    for _ in range(5):
        limiter.check("user-1")


def test_sixth_request_blocked(limiter):
    for _ in range(5):
        limiter.check("user-1")

    with pytest.raises(HTTPException) as exc:
        limiter.check("user-1")

    assert exc.value.status_code == 429


def test_retry_after_header(limiter):
    for _ in range(5):
        limiter.check("user-1")

    with pytest.raises(HTTPException) as exc:
        limiter.check("user-1")

    assert int(exc.value.headers["Retry-After"]) > 0


def test_users_are_isolated(limiter):
    for _ in range(5):
        limiter.check("user-1")

    limiter.check("user-2")


def test_minute_limit_resets(limiter):
    with patch("app.core.rate_limiter.time.monotonic") as clock:
        clock.return_value = 100

        for _ in range(5):
            limiter.check("user-1")

        clock.return_value = 161
        limiter.check("user-1")


def test_hourly_limit(limiter):
    with patch("app.core.rate_limiter.time.monotonic") as clock:
        for batch in range(6):
            clock.return_value = batch * 61

            for _ in range(5):
                limiter.check("user-1")

        clock.return_value = 366

        with pytest.raises(HTTPException) as exc:
            limiter.check("user-1")

        assert exc.value.status_code == 429


def test_hourly_limit_resets(limiter):
    with patch("app.core.rate_limiter.time.monotonic") as clock:
        for batch in range(6):
            clock.return_value = batch * 61

            for _ in range(5):
                limiter.check("user-1")

        clock.return_value = 3601
        limiter.check("user-1")
