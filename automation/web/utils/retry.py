import time
from typing import Callable, TypeVar

T = TypeVar("T")


def with_retry(fn: Callable[[], T], retries: int = 1, delay_seconds: float = 0.5) -> T:
    last_err = None
    for attempt in range(retries + 1):
        try:
            return fn()
        except Exception as exc:
            last_err = exc
            if attempt < retries:
                time.sleep(delay_seconds)
    raise last_err  # type: ignore[misc]
