package com.phytopharm.automation.utils;

import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

public class ScreenshotUtil {
    public static String capture(WebDriver driver, Path dir, String fileName) {
        try {
            Files.createDirectories(dir);
            String safe = fileName.replaceAll("[^A-Za-z0-9_-]", "_");
            Path target = dir.resolve(safe + ".png");
            File src = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
            Files.copy(src.toPath(), target, StandardCopyOption.REPLACE_EXISTING);
            return target.toString();
        } catch (Exception e) {
            return "";
        }
    }
}
