package com.phytopharm.automation.drivers;

import com.phytopharm.automation.config.ConfigReader;
import io.appium.java_client.android.AndroidDriver;
import io.appium.java_client.android.options.UiAutomator2Options;
import io.appium.java_client.appmanagement.ApplicationState;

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
                    Duration.ofSeconds(ConfigReader.getInt("implicit.wait.seconds", 2))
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
        for (int attempt = 0; attempt < 15; attempt++) {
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

    /**
     * Checks whether the driver is currently inside an active WebView context;
     * if it fell back to NATIVE_APP (e.g. after Android restarted GMS/FontsProvider),
     * brings the app to foreground and reattaches the WebView context.
     */
    public static boolean ensureWebViewContext(AndroidDriver driver) {
        if (driver == null) return false;
        try {
            String ctx = driver.getContext();
            if (ctx != null && ctx.toUpperCase().contains("WEBVIEW")) {
                return true;
            }
        } catch (Exception ignored) {
        }
        return recoverAppAndWebView(driver);
    }

    /**
     * Recovers a dropped Android WebView / renderer session by switching to NATIVE_APP,
     * foregrounding (or cold-restarting) the target APK if Android killed it mid-suite,
     * and reattaching Chromedriver to the WebView context.
     */
    public static boolean recoverAppAndWebView(AndroidDriver driver) {
        if (driver == null) return false;
        String appPackage = ConfigReader.get("app.package", "com.phytopharm.bridge");
        try {
            driver.context("NATIVE_APP");
        } catch (Exception ignored) {
        }

        try {
            ApplicationState state = driver.queryAppState(appPackage);
            if (state != ApplicationState.RUNNING_IN_FOREGROUND) {
                driver.activateApp(appPackage);
                Thread.sleep(1500);
            }
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            return false;
        } catch (Exception ignored) {
        }

        if (switchToWebViewIfAvailable(driver)) {
            return true;
        }

        // Fallback: terminate and cold-relaunch app if renderer socket was stale
        try {
            driver.context("NATIVE_APP");
            driver.terminateApp(appPackage);
            Thread.sleep(500);
            driver.activateApp(appPackage);
            Thread.sleep(1500);
            return switchToWebViewIfAvailable(driver);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            return false;
        } catch (Exception ignored) {
            return false;
        }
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
