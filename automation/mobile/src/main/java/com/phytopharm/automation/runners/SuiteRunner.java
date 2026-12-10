package com.phytopharm.automation.runners;

import com.phytopharm.automation.data.TestCaseCatalog;

public class SuiteRunner {
    public static void main(String[] args) {
        System.out.println("PhytoPharm Android Appium Catalog size: " + TestCaseCatalog.buildAll().size());
    }
}
