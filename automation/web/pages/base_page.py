from urllib.parse import urljoin
from selenium.webdriver.remote.webdriver import WebDriver
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.by import By


class BasePage:
    """Shared Page Object Model base class using BASE_URL exclusively."""

    def __init__(self, driver: WebDriver, base_url: str, timeout: int = 12):
        self.driver = driver
        self.base_url = base_url.rstrip("/") + "/"
        self.wait = WebDriverWait(driver, timeout)

    def open_path(self, relative_path: str = ""):
        target = urljoin(self.base_url, relative_path.lstrip("/"))
        self.driver.get(target)
        self.wait_ready()
        return target

    def wait_ready(self):
        self.wait.until(lambda d: d.execute_script("return document.readyState") == "complete")

    def wait_visible(self, locator: tuple[str, str]):
        return self.wait.until(EC.visibility_of_element_located(locator))

    def wait_clickable(self, locator: tuple[str, str]):
        return self.wait.until(EC.element_to_be_clickable(locator))

    def click(self, locator: tuple[str, str]):
        el = self.wait_clickable(locator)
        el.click()
        return el

    def fill(self, locator: tuple[str, str], value: str):
        el = self.wait_visible(locator)
        el.clear()
        el.send_keys(value)
        return el

    def get_console_errors(self) -> list[str]:
        try:
            logs = self.driver.get_log("browser")
            return [entry["message"] for entry in logs if entry.get("level") == "SEVERE"]
        except Exception:
            return []

    def body_text(self) -> str:
        return self.driver.find_element(By.TAG_NAME, "body").text
