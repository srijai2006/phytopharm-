from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service


class DriverFactory:
    """Creates configured Headless Chrome WebDriver instances with console logging."""

    @staticmethod
    def create_chrome_driver(
        headless: bool = True,
        window_size: str = "1440,900",
        page_load_timeout: int = 30,
    ) -> webdriver.Chrome:
        options = Options()
        if headless:
            options.add_argument("--headless=new")
        options.add_argument(f"--window-size={window_size}")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
        options.add_argument("--disable-gpu")
        options.add_argument("--disable-extensions")
        options.add_argument("--remote-allow-origins=*")
        options.set_capability("goog:loggingPrefs", {"browser": "ALL"})

        driver = webdriver.Chrome(options=options, service=Service())
        driver.set_page_load_timeout(page_load_timeout)
        return driver
