package com.phytopharm.automation.utils;

import io.appium.java_client.android.AndroidDriver;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;

import java.nio.file.Files;
import java.nio.file.Path;

public class ScreenshotUtil {
    public static String capture(WebDriver driver, Path dir, String fileName) {
        String prevContext = null;
        AndroidDriver android = (driver instanceof AndroidDriver) ? (AndroidDriver) driver : null;
        try {
            Files.createDirectories(dir);
            String safe = fileName.replaceAll("[^A-Za-z0-9_-]", "_");
            Path target = dir.resolve(safe + ".png");
            if (android != null) {
                prevContext = android.getContext();
                if (prevContext != null && !prevContext.equalsIgnoreCase("NATIVE_APP")) {
                    android.context("NATIVE_APP");
                }
            }
            byte[] png = ((TakesScreenshot) driver).getScreenshotAs(OutputType.BYTES);
            Files.write(target, png);
            return target.toString();
        } catch (Exception e) {
            return "";
        } finally {
            if (android != null && prevContext != null && !prevContext.equalsIgnoreCase("NATIVE_APP")) {
                try {
                    android.context(prevContext);
                } catch (Exception restoreFailed) {
                    // Dead WebView context cannot be restored; ensure we stay in clean NATIVE_APP
                    try {
                        android.context("NATIVE_APP");
                    } catch (Exception ignored) {
                    }
                }
            }
        }
    }
}
