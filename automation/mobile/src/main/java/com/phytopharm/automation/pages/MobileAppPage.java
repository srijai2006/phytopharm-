package com.phytopharm.automation.pages;

import io.appium.java_client.android.AndroidDriver;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

public class MobileAppPage {
    private final AndroidDriver driver;
    private final WebDriverWait wait;

    public static final By ENTER_PLATFORM_BTN = By.cssSelector("[data-testid='enter-platform-btn'], a[href*='dashboard']");
    public static final By TOGGLE_AUTH_BTN = By.cssSelector("[data-testid='toggle-auth-btn']");
    public static final By MOBILE_MENU_BTN = By.cssSelector("[data-testid='mobile-menu-btn']");
    public static final By BODY = By.tagName("body");

    public MobileAppPage(AndroidDriver driver, int waitSeconds) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(waitSeconds));
    }

    public boolean isWebViewRendered() {
        try {
            Boolean rendered = wait.until(d -> {
                try {
                    WebElement body = d.findElement(BODY);
                    return body != null && !body.getText().isBlank();
                } catch (Exception ex) {
                    return false;
                }
            });
            return Boolean.TRUE.equals(rendered);
        } catch (Exception e) {
            return false;
        }
    }

    public void tapEnterPlatformIfPresent() {
        try {
            if (!driver.findElements(ENTER_PLATFORM_BTN).isEmpty()) {
                driver.findElement(ENTER_PLATFORM_BTN).click();
            }
        } catch (Exception ignored) {
        }
    }

    public String getCurrentActivitySafe() {
        try {
            return driver.currentActivity();
        } catch (Exception e) {
            return "WebView";
        }
    }
}
