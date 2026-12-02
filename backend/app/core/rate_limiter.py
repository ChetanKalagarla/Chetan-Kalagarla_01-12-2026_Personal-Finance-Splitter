import math
import time

from collections import deque
from threading import Lock

from fastapi import Depends, HTTPException

from app.core.security import get_current_user


class ChatRateLimiter:

    def __init__(self):
        self.requests = {}
        self.lock = Lock()

    def check(self, user_id: str):
        now = time.monotonic()

        with self.lock:

            for key, history in list(self.requests.items()):
                while history and now - history[0] >= 3600:
                    history.popleft()

                if not history:
                    del self.requests[key]

            history = self.requests.setdefault(
                user_id, deque()
            )

            recent = [
                timestamp for timestamp in history
                if now - timestamp < 60
            ]

            retry_after = 0

            if len(recent) >= 5:
                retry_after = max(
                    retry_after,
                    math.ceil(60 - (now - recent[0]))
                )

            if len(history) >= 30:
                retry_after = max(
                    retry_after,
                    math.ceil(3600 - (now - history[0]))
                )

            if retry_after > 0:
                raise HTTPException(
                    status_code=429,
                    detail=(
                        "Too many AI requests. "
                        f"Please try again in {retry_after} seconds."
                    ),
                    headers={
                        "Retry-After": str(retry_after)
                    }
                )

            history.append(now)


chat_rate_limiter = ChatRateLimiter()


def enforce_chat_rate_limit(
    user=Depends(get_current_user)
):
    chat_rate_limiter.check(str(user.id))
    return user
