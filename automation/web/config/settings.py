import os
from urllib.parse import urlparse


class Settings:
    """Centralized configuration for live GitHub Pages Selenium E2E automation."""

    BASE_URL: str = os.getenv("BASE_URL", "").strip()
    EXPLICIT_WAIT: int = int(os.getenv("SELENIUM_EXPLICIT_WAIT", "12"))
    PAGE_LOAD_TIMEOUT: int = int(os.getenv("SELENIUM_PAGE_TIMEOUT", "30"))
    RETRY_COUNT: int = int(os.getenv("SELENIUM_RETRIES", "1"))
    PARALLEL_WORKERS: int = int(os.getenv("SELENIUM_WORKERS", "2"))
    HEADLESS: bool = os.getenv("SELENIUM_HEADLESS", "true").lower() != "false"
    OUTPUT_DIR: str = os.getenv("TEST_RESULTS_DIR", "Test Results")

    @classmethod
    def validate_live_url(cls) -> str:
        if not cls.BASE_URL:
            raise ValueError(
                "BASE_URL environment variable is required and must point to the live GitHub Pages deployment."
            )
        parsed = urlparse(cls.BASE_URL)
        host = (parsed.hostname or "").lower()
        forbidden_hosts = {"localhost", "127.0.0.1", "0.0.0.0", "::1"}
        if host in forbidden_hosts or host.endswith(".local"):
            raise ValueError(
                f"Forbidden BASE_URL '{cls.BASE_URL}': Selenium must run only against the live GitHub Pages deployment, never localhost."
            )
        if parsed.scheme not in ("http", "https"):
            raise ValueError(f"Invalid BASE_URL scheme: '{cls.BASE_URL}'")
        return cls.BASE_URL.rstrip("/") + "/"
