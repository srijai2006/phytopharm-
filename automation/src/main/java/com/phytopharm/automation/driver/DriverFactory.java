package com.phytopharm.automation.driver;

import io.appium.java_client.android.AndroidDriver;
import io.appium.java_client.remote.MobileCapabilityType;
import org.openqa.selenium.remote.DesiredCapabilities;

import java.net.MalformedURLException;
import java.net.URL;

/**
 * Singleton driver manager that creates and provides a configured AndroidDriver instance.
 */
public class DriverFactory {
    private static AndroidDriver driver;

    private DriverFactory() {
        // Prevent instantiation
    }

    public static AndroidDriver getDriver() {
        if (driver == null) {
            driver = createDriver();
        }
        return driver;
    }

    private static AndroidDriver createDriver() {
        DesiredCapabilities caps = new DesiredCapabilities();
        caps.setCapability(MobileCapabilityType.PLATFORM_NAME, com.phytopharm.automation.config.ConfigReader.get("platformName"));
        caps.setCapability(MobileCapabilityType.PLATFORM_VERSION, com.phytopharm.automation.config.ConfigReader.get("platformVersion"));
        caps.setCapability(MobileCapabilityType.DEVICE_NAME, com.phytopharm.automation.config.ConfigReader.get("deviceName"));
        caps.setCapability(MobileCapabilityType.AUTOMATION_NAME, com.phytopharm.automation.config.ConfigReader.get("automationName"));
        caps.setCapability(MobileCapabilityType.APP_PACKAGE, com.phytopharm.automation.config.ConfigReader.get("appPackage"));
        caps.setCapability(MobileCapabilityType.APP_ACTIVITY, com.phytopharm.automation.config.ConfigReader.get("appActivity"));
        caps.setCapability(MobileCapabilityType.NO_RESET, Boolean.parseBoolean(com.phytopharm.automation.config.ConfigReader.get("noReset")));
        caps.setCapability(MobileCapabilityType.FULL_RESET, Boolean.parseBoolean(com.phytopharm.automation.config.ConfigReader.get("fullReset")));
        caps.setCapability(MobileCapabilityType.NEW_COMMAND_TIMEOUT, 300);
        try {
            URL serverUrl = new URL(com.phytopharm.automation.config.ConfigReader.get("appiumServerURL"));
            return new AndroidDriver(serverUrl, caps);
        } catch (MalformedURLException e) {
            throw new RuntimeException("Invalid Appium server URL", e);
        }
    }

    public static void quitDriver() {
        if (driver != null) {
            driver.quit();
            driver = null;
        }
    }
}

