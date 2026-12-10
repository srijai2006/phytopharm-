from selenium.webdriver.common.by import By
from automation.web.pages.base_page import BasePage


class LoginPage(BasePage):
    ENTER_PLATFORM_BTN = (By.CSS_SELECTOR, "[data-testid='enter-platform-btn'], a[href*='dashboard']")
    TOGGLE_AUTH_BTN = (By.CSS_SELECTOR, "[data-testid='toggle-auth-btn']")
    TAB_SIGNIN = (By.CSS_SELECTOR, "[data-testid='tab-signin']")
    TAB_REGISTER = (By.CSS_SELECTOR, "[data-testid='tab-register']")
    USERNAME_INPUT = (By.ID, "auth-username")
    EMAIL_INPUT = (By.ID, "auth-email")
    PASSWORD_INPUT = (By.ID, "auth-password")
    SUBMIT_BTN = (By.CSS_SELECTOR, "[data-testid='auth-submit-btn']")
    ALERT_BOX = (By.CSS_SELECTOR, "[role='alert']")

    def open(self):
        return self.open_path("")

    def enter_as_guest(self):
        self.click(self.ENTER_PLATFORM_BTN)
        self.wait.until(lambda d: "dashboard" in d.current_url)

    def open_auth_form(self):
        self.click(self.TOGGLE_AUTH_BTN)
        self.wait_visible(self.EMAIL_INPUT)


class DashboardPage(BasePage):
    MOBILE_MENU_BTN = (By.CSS_SELECTOR, "[data-testid='mobile-menu-btn']")
    HEADING = (By.TAG_NAME, "h1")
    NAV_LINKS = (By.CSS_SELECTOR, "nav a")

    def open_dashboard(self, subpath: str = "dashboard/"):
        return self.open_path(subpath)

    def open_converter(self):
        return self.open_path("dashboard/converter/")

    def open_scanner(self):
        return self.open_path("dashboard/scanner/")

    def open_profile(self):
        return self.open_path("dashboard/profile/")

    def open_database(self):
        return self.open_path("dashboard/database/")

    def open_prescriptions(self):
        return self.open_path("dashboard/saved-prescriptions/")

    def open_consult(self):
        return self.open_path("dashboard/consult/")

    def open_assistant(self):
        return self.open_path("dashboard/assistant/")

    def open_disease_recommender(self):
        return self.open_path("dashboard/disease-recommender/")

    def open_interaction_checker(self):
        return self.open_path("dashboard/interaction-checker/")

    def open_comparison(self):
        return self.open_path("dashboard/comparison/")

    def open_specialist(self):
        return self.open_path("dashboard/specialist/")

    def open_research(self):
        return self.open_path("dashboard/research/")
