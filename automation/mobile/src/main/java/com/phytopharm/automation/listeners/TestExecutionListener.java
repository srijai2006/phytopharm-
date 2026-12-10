package com.phytopharm.automation.listeners;

import org.testng.ITestContext;
import org.testng.ITestListener;
import org.testng.ITestResult;

public class TestExecutionListener implements ITestListener {
    @Override
    public void onStart(ITestContext context) {
        System.out.println("[AppiumSuite] Starting: " + context.getName());
    }

    @Override
    public void onTestFailure(ITestResult result) {
        System.err.println("[AppiumSuite] Failed: " + result.getName() + " -> " + result.getThrowable());
    }

    @Override
    public void onFinish(ITestContext context) {
        System.out.println("[AppiumSuite] Finished: " + context.getName());
    }
}
