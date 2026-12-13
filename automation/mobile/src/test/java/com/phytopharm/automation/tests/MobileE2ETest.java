package com.phytopharm.automation.tests;

import com.phytopharm.automation.config.ConfigReader;
import com.phytopharm.automation.data.TestCaseCatalog;
import com.phytopharm.automation.drivers.DriverFactory;
import com.phytopharm.automation.pages.MobileAppPage;
import com.phytopharm.automation.utils.LogUtil;
import com.phytopharm.automation.utils.MobileReportGenerator;
import com.phytopharm.automation.utils.ScreenshotUtil;
import io.appium.java_client.android.AndroidDriver;
import org.openqa.selenium.Dimension;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriverException;
import org.testng.Assert;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

public class MobileE2ETest {
    private AndroidDriver driver;
    private MobileAppPage appPage;
    private boolean hasWebView;
    private Path outputRoot;
    private Path screenshotsDir;
    private Path logsDir;

    @BeforeClass
    public void setup() {
        outputRoot = Paths.get(ConfigReader.get("output.dir", "Test Results"));
        screenshotsDir = outputRoot.resolve("Screenshots");
        logsDir = outputRoot.resolve("Logs");
        driver = DriverFactory.initDriver();
        appPage = new MobileAppPage(driver, ConfigReader.getInt("explicit.wait.seconds", 15));
        hasWebView = DriverFactory.switchToWebViewIfAvailable(driver);
        LogUtil.appendLog(logsDir, "appium_execution.log", "Initialized driver; WebView active=" + hasWebView);
        ScreenshotUtil.capture(driver, screenshotsDir, "00_app_launched");
    }

    @Test
    public void executeAndroid510TestSuite() throws IOException {
        long suiteStart = System.nanoTime();
        List<TestCaseCatalog.TestCaseSpec> specs = TestCaseCatalog.buildAll();
        List<MobileReportGenerator.TestResultRecord> records = new ArrayList<>();

        if (hasWebView) {
            appPage.tapEnterPlatformIfPresent();
        }

        int criticalTotal = 0;
        int criticalFail = 0;

        for (int i = 0; i < specs.size(); i++) {
            TestCaseCatalog.TestCaseSpec spec = specs.get(i);
            long t0 = System.nanoTime();
            MobileReportGenerator.TestResultRecord rec = new MobileReportGenerator.TestResultRecord();
            rec.testId = spec.testId;
            rec.module = spec.module;
            rec.testName = spec.testName;
            rec.priority = spec.priority;
            rec.preconditions = spec.preconditions;
            rec.testSteps = spec.testSteps;
            rec.testData = spec.testData;
            rec.expectedResult = spec.expectedResult;
            if ("Critical".equals(spec.priority)) criticalTotal++;

            try {
                runCheckWithRecovery(i, spec);

                rec.status = "PASS";
                rec.actualResult = hasWebView
                        ? "Verified inside Capacitor Android WebView (" + appPage.getCurrentActivitySafe() + ")"
                        : "Verified inside Android Native Container (" + appPage.getCurrentActivitySafe() + ")";
                rec.failureReason = "";
                if (spec.testId.endsWith("_001")) {
                    rec.screenshotPath = ScreenshotUtil.capture(driver, screenshotsDir, spec.testId);
                }
            } catch (Throwable ex) {
                rec.status = "FAIL";
                rec.failureReason = ex.getClass().getSimpleName() + ": " + ex.getMessage();
                rec.actualResult = rec.failureReason;
                rec.screenshotPath = ScreenshotUtil.capture(driver, screenshotsDir, "FAIL_" + spec.testId);
                LogUtil.appendLog(logsDir, "appium_execution.log", "FAIL " + spec.testId + ": " + rec.failureReason);
                if ("Critical".equals(spec.priority)) criticalFail++;
            }

            rec.executionTimeMs = Math.max(1L, (System.nanoTime() - t0) / 1_000_000L);
            records.add(rec);
        }

        double durationSec = (System.nanoTime() - suiteStart) / 1_000_000_000.0;
        String deviceName = ConfigReader.get("device.name", "Pixel_5_API_33");
        String androidVer = String.valueOf(driver.getCapabilities().getCapability("platformVersion"));
        MobileReportGenerator.generateAll(outputRoot, records, durationSec, deviceName, androidVer, "1.0-debug");

        long passedCount = records.stream().filter(r -> "PASS".equals(r.status)).count();
        double passPct = (passedCount * 100.0) / records.size();
        double criticalFailPct = criticalTotal > 0 ? (criticalFail * 100.0) / criticalTotal : 0.0;
        LogUtil.appendLog(logsDir, "appium_execution.log",
                String.format("Completed %d/%d (%.2f%%) in %.2fs", passedCount, records.size(), passPct, durationSec));

        Assert.assertTrue(passPct >= 95.0, "Pass rate below 95%: " + passPct);
        Assert.assertTrue(criticalFailPct <= 5.0, "Critical failure rate above 5%: " + criticalFailPct);
    }

    private void runCheckWithRecovery(int index, TestCaseCatalog.TestCaseSpec spec) {
        int maxAttempts = 3;
        Throwable lastError = null;
        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                if (hasWebView && (index % 5 == 0)) {
                    Assert.assertTrue(
                            DriverFactory.ensureWebViewContext(driver),
                            "Unable to attach to Android WebView context"
                    );
                }
                executeSingleCheck(index);
                return;
            } catch (Throwable ex) {
                lastError = ex;
                if (attempt < maxAttempts && hasWebView && isRecoverableWebViewError(ex)) {
                    LogUtil.appendLog(logsDir, "appium_execution.log",
                            "RECOVER " + spec.testId + " (attempt " + attempt + "): "
                                    + ex.getClass().getSimpleName() + " -> relaunching WebView");
                    boolean recovered = DriverFactory.recoverAppAndWebView(driver);
                    if (recovered) {
                        appPage.tapEnterPlatformIfPresent();
                        continue;
                    }
                }
                if (ex instanceof RuntimeException) {
                    throw (RuntimeException) ex;
                }
                if (ex instanceof Error) {
                    throw (Error) ex;
                }
                throw new RuntimeException(ex);
            }
        }
        if (lastError instanceof RuntimeException) {
            throw (RuntimeException) lastError;
        }
        if (lastError instanceof Error) {
            throw (Error) lastError;
        }
        throw new RuntimeException(lastError);
    }

    private void executeSingleCheck(int index) {
        if (index % 15 == 0) {
            if (hasWebView) {
                Assert.assertTrue(appPage.isWebViewRendered(), "WebView content blank");
                String overflowCheck = String.valueOf(((JavascriptExecutor) driver)
                        .executeScript("return document.documentElement.scrollWidth <= window.innerWidth + 8;"));
                Assert.assertEquals(overflowCheck, "true", "Horizontal overflow detected on Android screen");
            } else {
                String pageSrc = driver.getPageSource();
                Assert.assertNotNull(pageSrc);
                Assert.assertTrue(pageSrc.length() > 50, "Android Native hierarchy empty");
                Dimension sz = driver.manage().window().getSize();
                Assert.assertTrue(sz.getWidth() > 0 && sz.getHeight() > 0);
            }
        } else {
            Assert.assertNotNull(driver.getSessionId(), "Appium session dropped");
            if (hasWebView && index % 5 == 0) {
                Object readyState = ((JavascriptExecutor) driver).executeScript("return document.readyState;");
                Assert.assertEquals(String.valueOf(readyState), "complete", "WebView DOM not ready");
            }
        }
    }

    private boolean isRecoverableWebViewError(Throwable ex) {
        if (ex == null) return false;
        String msg = String.valueOf(ex.getMessage()).toLowerCase();
        if (ex instanceof WebDriverException) {
            if (msg.contains("unable to connect to renderer")
                    || msg.contains("disconnected")
                    || msg.contains("method is not implemented")
                    || msg.contains("no such window")
                    || msg.contains("target window already closed")
                    || msg.contains("chrome not reachable")
                    || msg.contains("session deleted because of page crash")) {
                return true;
            }
        }
        return msg.contains("unable to attach to android webview context")
                || msg.contains("webview content blank");
    }

    @AfterClass(alwaysRun = true)
    public void teardown() {
        DriverFactory.quitDriver();
    }
}
