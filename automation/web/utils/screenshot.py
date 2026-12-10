from pathlib import Path
from selenium.webdriver.remote.webdriver import WebDriver


def capture_screenshot(driver: WebDriver, target_dir: Path, name: str) -> str:
    target_dir.mkdir(parents=True, exist_ok=True)
    safe_name = "".join(c if c.isalnum() or c in ("-", "_") else "_" for c in name)
    path = target_dir / f"{safe_name}.png"
    driver.save_screenshot(str(path))
    return str(path)
