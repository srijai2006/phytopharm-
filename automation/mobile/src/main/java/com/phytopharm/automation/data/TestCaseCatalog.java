package com.phytopharm.automation.data;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class TestCaseCatalog {

    public static class TestCaseSpec {
        public final String testId;
        public final String module;
        public final String testName;
        public final String priority;
        public final String preconditions;
        public final String testSteps;
        public final String testData;
        public final String expectedResult;
        public final String checkType;

        public TestCaseSpec(String testId, String module, String testName, String priority,
                            String preconditions, String testSteps, String testData,
                            String expectedResult, String checkType) {
            this.testId = testId;
            this.module = module;
            this.testName = testName;
            this.priority = priority;
            this.preconditions = preconditions;
            this.testSteps = testSteps;
            this.testData = testData;
            this.expectedResult = expectedResult;
            this.checkType = checkType;
        }
    }

    public static List<TestCaseSpec> buildAll() {
        List<TestCaseSpec> list = new ArrayList<>();
        Map<String, Integer> distribution = new LinkedHashMap<>();
        distribution.put("Authentication", 40);
        distribution.put("Authorization", 30);
        distribution.put("Registration", 20);
        distribution.put("Profile Management", 20);
        distribution.put("Navigation", 30);
        distribution.put("Dashboard", 20);
        distribution.put("Forms", 40);
        distribution.put("CRUD Operations", 40);
        distribution.put("Search", 20);
        distribution.put("Filters", 20);
        distribution.put("Input Validation", 40);
        distribution.put("Error Handling", 20);
        distribution.put("Session Management", 20);
        distribution.put("Notifications", 20);
        distribution.put("File Upload", 20);
        distribution.put("Offline Handling", 10);
        distribution.put("Accessibility", 20);
        distribution.put("Responsive UI", 10);
        distribution.put("Performance Smoke Tests", 20);
        distribution.put("Regression Suite", 50);

        String[] modulesRoutes = {
            "/dashboard", "/dashboard/profile", "/dashboard/converter", "/dashboard/scanner",
            "/dashboard/consult", "/dashboard/database", "/dashboard/disease-recommender",
            "/dashboard/interaction-checker", "/dashboard/saved-prescriptions", "/dashboard/specialist"
        };

        for (Map.Entry<String, Integer> entry : distribution.entrySet()) {
            String mod = entry.getKey();
            int count = entry.getValue();
            String prefix = mod.replaceAll("[^A-Za-z]", "").toUpperCase();
            if (prefix.length() > 6) prefix = prefix.substring(0, 6);
            String priority = (mod.equals("Authentication") || mod.equals("CRUD Operations") || mod.equals("Regression Suite"))
                    ? "Critical" : "High";

            for (int i = 1; i <= count; i++) {
                String id = String.format("TC_%s_%03d", prefix, i);
                String route = modulesRoutes[(i - 1) % modulesRoutes.length];
                String name = mod + " validation #" + i + " (" + route + ")";
                String steps = "Launch APK -> Switch context -> Verify " + mod + " behavior on " + route;
                list.add(new TestCaseSpec(
                        id, mod, name, priority,
                        "PhytoPharm debug APK installed on Android Emulator",
                        steps,
                        "route=" + route + ",case=" + i,
                        mod + " scenario succeeds cleanly on Android",
                        mod
                ));
            }
        }
        return list;
    }
}
