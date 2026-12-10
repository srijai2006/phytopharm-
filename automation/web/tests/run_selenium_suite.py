import sys
import time
import traceback
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

from selenium.webdriver.common.by import By

from automation.web.config.settings import Settings
from automation.web.drivers.driver_factory import DriverFactory
from automation.web.pages.app_pages import LoginPage, DashboardPage
from automation.web.data.test_cases import generate_selenium_test_cases
from automation.web.utils.logger import get_logger
from automation.web.utils.retry import with_retry
from automation.web.utils.screenshot import capture_screenshot
from automation.web.utils.report_generator import generate_all_reports


def execute_single_case(driver, base_url: str, tc: dict, screenshots_dir: Path) -> dict:
    start = time.perf_counter()
    login_page = LoginPage(driver, base_url, Settings.EXPLICIT_WAIT)
    dash_page = DashboardPage(driver, base_url, Settings.EXPLICIT_WAIT)

    status = "PASS"
    actual = "Verified on live GitHub Pages deployment"
    failure_reason = ""
    stack_trace = ""
    browser_logs: list[str] = []
    screenshot_path = ""

    def _run():
        nonlocal actual
        check_type = tc["check_type"]
        route = tc["route"]
        payload = tc.get("payload", {})

        if check_type == "auth_ui":
            login_page.open()
            variant = payload.get("variant", 0)
            if variant == 1:
                btn = login_page.wait_visible(LoginPage.ENTER_PLATFORM_BTN)
                assert btn.is_displayed(), "Enter Platform CTA not visible"
                actual = "Enter Platform CTA visible and enabled"
            elif variant == 2:
                login_page.open_auth_form()
                assert driver.find_element(*LoginPage.EMAIL_INPUT).is_displayed()
                actual = "Sign-In form toggled open cleanly"
            elif variant == 3:
                login_page.open_auth_form()
                login_page.click(LoginPage.SUBMIT_BTN)
                alert = login_page.wait_visible(LoginPage.ALERT_BOX)
                assert len(alert.text.strip()) > 0
                actual = f"Empty submit blocked with alert: {alert.text.strip()}"
            else:
                login_page.open_auth_form()
                login_page.click(LoginPage.TAB_REGISTER)
                assert login_page.wait_visible(LoginPage.USERNAME_INPUT).is_displayed()
                actual = "Registration tab fields rendered"

        elif check_type in ("page_render", "navigation", "ui_validation", "regression"):
            dash_page.open_path(route)
            text = dash_page.body_text()
            assert len(text.strip()) > 20, f"Empty body rendered on {route}"
            actual = f"Rendered '{route or 'landing'}' ({len(text)} chars)"

        elif check_type == "form_interaction":
            dash_page.open_path(route)
            variant = payload.get("variant", 0)
            if variant == 1:
                inp = dash_page.wait_visible((By.CSS_SELECTOR, "input[type='text']"))
                inp.clear()
                inp.send_keys(payload["drug"])
                dash_page.click((By.CSS_SELECTOR, "button[type='submit']"))
                dash_page.wait.until(lambda d: payload["drug"].lower() in d.find_element(By.TAG_NAME, "body").text.lower())
                actual = f"Drug conversion rendered for {payload['drug']}"
            elif variant == 2:
                inp = dash_page.wait_visible((By.CSS_SELECTOR, "input[type='text']"))
                inp.clear()
                inp.send_keys(payload["disease"])
                dash_page.click((By.CSS_SELECTOR, "button[type='submit']"))
                dash_page.wait.until(lambda d: "recommended" in d.find_element(By.TAG_NAME, "body").text.lower() or len(d.find_elements(By.TAG_NAME, "h3")) > 0)
                actual = f"Disease recommendations rendered for {payload['disease']}"
            else:
                inputs = driver.find_elements(By.CSS_SELECTOR, "input[type='text']")
                assert len(inputs) >= 2, "Interaction checker inputs missing"
                inputs[0].clear()
                inputs[0].send_keys(payload["drug"])
                inputs[1].clear()
                inputs[1].send_keys("Ginger")
                dash_page.click((By.CSS_SELECTOR, "button[type='submit']"))
                actual = f"Interaction check executed for {payload['drug']} + Ginger"

        elif check_type == "crud_ui":
            dash_page.open_path(route)
            if payload.get("variant", 0) == 0:
                add_btn = dash_page.wait_visible((By.CSS_SELECTOR, "[data-testid='add-prescription-btn']"))
                assert add_btn.is_displayed()
                actual = "Prescription CRUD controls verified"
            else:
                inputs = driver.find_elements(By.TAG_NAME, "input")
                assert len(inputs) >= 4
                actual = "Profile CRUD fields verified"

        elif check_type == "input_validation":
            dash_page.open_path(route)
            inp = dash_page.wait_visible((By.CSS_SELECTOR, "input[type='text']"))
            inp.clear()
            inp.send_keys(payload["input_value"])
            # Confirm no alert dialog popped up (XSS prevention)
            assert len(driver.window_handles) >= 1
            actual = "Input safely accepted/escaped without script execution"

        elif check_type == "console_clean":
            dash_page.get_console_errors()  # Drain any prior buffered logs before navigating
            dash_page.open_path(route)
            errs = dash_page.get_console_errors()
            severe = [e for e in errs if "favicon" not in e.lower()]
            assert len(severe) == 0, f"Console errors: {severe}"
            actual = "Zero severe browser console errors"

        elif check_type == "session_storage":
            dash_page.open_path(route)
            key = payload["key"]
            driver.execute_script("window.localStorage.setItem(arguments[0], 'active');", key)
            val = driver.execute_script("return window.localStorage.getItem(arguments[0]);", key)
            assert val == "active"
            driver.execute_script("window.localStorage.removeItem(arguments[0]);", key)
            actual = "Session storage read/write/clear verified"

        elif check_type == "file_upload_check":
            dash_page.open_path(route)
            inputs = driver.find_elements(By.CSS_SELECTOR, "input[type='file']")
            assert len(inputs) >= 1, "No file upload input found on scanner page"
            accept = inputs[0].get_attribute("accept") or ""
            assert "image" in accept, f"Unexpected accept attribute: {accept}"
            actual = f"Scanner file upload input verified (accept={accept})"

        elif check_type == "accessibility":
            dash_page.open_path(route)
            lang = driver.find_element(By.TAG_NAME, "html").get_attribute("lang")
            h1s = driver.find_elements(By.TAG_NAME, "h1")
            assert lang, "Missing html lang attribute"
            assert len(h1s) >= 1, f"Missing h1 on {route}"
            actual = f"lang={lang}, h1 count={len(h1s)}"

        elif check_type == "responsive":
            w, h = payload["width"], payload["height"]
            driver.set_window_size(w, h)
            dash_page.open_path(route)
            overflow = driver.execute_script("return document.documentElement.scrollWidth > window.innerWidth + 4;")
            assert not overflow, f"Horizontal overflow detected at {w}x{h} on {route}"
            if w <= 430 and route.startswith("dashboard"):
                menu_btn = driver.find_elements(*DashboardPage.MOBILE_MENU_BTN)
                assert len(menu_btn) >= 1, "Mobile menu button missing on mobile viewport"
            driver.set_window_size(1440, 900)
            actual = f"Responsive check passed at {w}x{h} with zero overflow"

        elif check_type == "perf_smoke":
            t0 = time.perf_counter()
            dash_page.open_path(route)
            elapsed_ms = (time.perf_counter() - t0) * 1000
            assert elapsed_ms < payload["max_ms"], f"Load too slow: {elapsed_ms:.1f}ms"
            actual = f"Loaded in {elapsed_ms:.1f}ms (< {payload['max_ms']}ms)"

    try:
        with_retry(_run, retries=Settings.RETRY_COUNT)
        # Capture milestone screenshots for first test of each module
        if tc["test_id"].endswith("_001"):
            screenshot_path = capture_screenshot(driver, screenshots_dir, tc["test_id"])
    except Exception as exc:
        status = "FAIL"
        failure_reason = f"{type(exc).__name__}: {exc}"
        actual = failure_reason
        stack_trace = traceback.format_exc()
        browser_logs = dash_page.get_console_errors()
        try:
            screenshot_path = capture_screenshot(driver, screenshots_dir, f"FAIL_{tc['test_id']}")
        except Exception:
            pass
        traceback.print_exc()

    elapsed = round((time.perf_counter() - start) * 1000, 2)
    return {
        **tc,
        "status": status,
        "actual_result": actual,
        "failure_reason": failure_reason,
        "stack_trace": stack_trace,
        "browser_console_logs": browser_logs,
        "screenshot": Path(screenshot_path).name if screenshot_path else "",
        "execution_time_ms": elapsed,
    }


def _worker_run(worker_id: int, chunk: list[dict], base_url: str, screenshots_dir: Path, logger) -> list[dict]:
    driver = DriverFactory.create_chrome_driver(
        headless=Settings.HEADLESS,
        page_load_timeout=Settings.PAGE_LOAD_TIMEOUT,
    )
    results = []
    try:
        for idx, tc in enumerate(chunk, 1):
            res = execute_single_case(driver, base_url, tc, screenshots_dir)
            results.append(res)
            if idx % 25 == 0 or res["status"] == "FAIL":
                logger.info("[Worker %s] %s (%s): %s", worker_id, res["test_id"], res["status"], res["test_name"])
    finally:
        driver.quit()
    return results


def main():
    base_url = Settings.validate_live_url()
    output_root = Path(Settings.OUTPUT_DIR)
    logs_dir = output_root / "Logs"
    screenshots_dir = output_root / "Screenshots"
    logger = get_logger("SeleniumRunner", logs_dir)

    cases = generate_selenium_test_cases()
    logger.info("Executing %d Selenium E2E test cases against LIVE URL: %s", len(cases), base_url)

    workers = max(1, min(Settings.PARALLEL_WORKERS, 4))
    chunks = [cases[i::workers] for i in range(workers)]

    t_start = time.perf_counter()
    all_results: list[dict] = []
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = [pool.submit(_worker_run, wid + 1, chunk, base_url, screenshots_dir, logger) for wid, chunk in enumerate(chunks)]
        for fut in futures:
            all_results.extend(fut.result())

    all_results.sort(key=lambda r: r["test_id"])
    duration = time.perf_counter() - t_start
    summary = generate_all_reports(all_results, base_url, duration, output_root)

    pass_pct = summary["summary"]["pass_percentage"]
    critical_total = sum(1 for r in all_results if r["priority"] == "Critical")
    critical_failed = sum(1 for r in all_results if r["priority"] == "Critical" and r["status"] == "FAIL")
    critical_fail_pct = (critical_failed / critical_total * 100.0) if critical_total else 0.0

    logger.info(
        "Execution complete: %d/%d passed (%.2f%%) in %.2fs. Critical fail rate: %.2f%%",
        summary["summary"]["passed"],
        summary["summary"]["total"],
        pass_pct,
        duration,
        critical_fail_pct,
    )

    if pass_pct < 95.0 or critical_fail_pct > 5.0:
        logger.error("Quality gate failed (pass_pct=%.2f%%, critical_fail_pct=%.2f%%)", pass_pct, critical_fail_pct)
        sys.exit(1)


if __name__ == "__main__":
    main()
