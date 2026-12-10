package com.phytopharm.automation.drivers;

import com.phytopharm.automation.config.ConfigReader;
import io.appium.java_client.android.AndroidDriver;
import io.appium.java_client.android.options.UiAutomator2Options;

import java.io.File;
import java.net.MalformedURLException;
import java.net.URI;
import java.net.URL;
import java.time.Duration;
import java.util.Set;

public class DriverFactory {
    private static final ThreadLocal<AndroidDriver> DRIVER = new ThreadLocal<>();

    public static AndroidDriver initDriver() {
        String serverUrl = ConfigReader.get("appium.server.url", "http://127.0.0.1:4723");
        String apkRel = ConfigReader.get("apk.path", "../../frontend/android/app/build/outputs/apk/debug/app-debug.apk");
        File apkFile = new File(apkRel).getAbsoluteFile();

        UiAutomator2Options options = new UiAutomator2Options()
                .setPlatformName(ConfigReader.get("platform.name", "Android"))
                .setAutomationName(ConfigReader.get("automation.name", "UiAutomator2"))
                .setDeviceName(ConfigReader.get("device.name", "emulator-5554"))
                .setAppPackage(ConfigReader.get("app.package", "com.phytopharm.bridge"))
                .setAppActivity(ConfigReader.get("app.activity", ".MainActivity"))
                .setAutoGrantPermissions(true)
                .setNoReset(false)
                .setNewCommandTimeout(Duration.ofSeconds(180));

        options.setCapability("appium:chromedriverAutodownload", true);
        options.setCapability("appium:ensureWebviewsHavePages", true);

        if (apkFile.exists()) {
            options.setApp(apkFile.getAbsolutePath());
        }

        try {
            URL serverUrlObj = URI.create(serverUrl).toURL();
            AndroidDriver driver = new AndroidDriver(serverUrlObj, options);
            driver.manage().timeouts().implicitlyWait(
                    Duration.ofSeconds(ConfigReader.getInt("implicit.wait.seconds", 10))
            );
            DRIVER.set(driver);
            return driver;
        } catch (MalformedURLException | IllegalArgumentException e) {
            throw new RuntimeException("Invalid Appium server URL: " + serverUrl, e);
        }
    }

    public static AndroidDriver getDriver() {
        return DRIVER.get();
    }

    public static boolean switchToWebViewIfAvailable(AndroidDriver driver) {
        for (int attempt = 0; attempt < 8; attempt++) {
            try {
                Set<String> contexts = driver.getContextHandles();
                for (String ctx : contexts) {
                    if (ctx != null && ctx.toUpperCase().contains("WEBVIEW")) {
                        driver.context(ctx);
                        return true;
                    }
                }
                Thread.sleep(1000);
            } catch (InterruptedException ie) {
                Thread.currentThread().interrupt();
                return false;
            } catch (Exception ignored) {
            }
        }
        return false;
    }

    public static void quitDriver() {
        AndroidDriver driver = DRIVER.get();
        if (driver != null) {
            try {
                driver.quit();
            } catch (Exception ignored) {
            } finally {
                DRIVER.remove();
            }
        }
    }
}
