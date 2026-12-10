package com.phytopharm.automation.utils;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.*;

public class MobileReportGenerator {

    public static class TestResultRecord {
        public String testId;
        public String module;
        public String testName;
        public String priority;
        public String preconditions;
        public String testSteps;
        public String testData;
        public String expectedResult;
        public String actualResult;
        public String status;
        public long executionTimeMs;
        public String failureReason;
        public String screenshotPath;
    }

    private static void styleHeader(Workbook wb, Row headerRow) {
        CellStyle style = wb.createCellStyle();
        Font font = wb.createFont();
        font.setBold(true);
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.DARK_GREEN.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        for (Cell cell : headerRow) {
            cell.setCellStyle(style);
        }
    }

    private static void writeSingleWorkbook(Path outPath, String sheetName, String[] headers, List<Object[]> rows) throws IOException {
        try (Workbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet(sheetName);
            Row h = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) h.createCell(i).setCellValue(headers[i]);
            styleHeader(wb, h);
            int rIdx = 1;
            for (Object[] rowData : rows) {
                Row r = sheet.createRow(rIdx++);
                for (int c = 0; c < rowData.length; c++) {
                    r.createCell(c).setCellValue(String.valueOf(rowData[c] == null ? "" : rowData[c]));
                }
            }
            try (FileOutputStream fos = new FileOutputStream(outPath.toFile())) {
                wb.write(fos);
            }
        }
    }

    public static void generateAll(Path outputRoot, List<TestResultRecord> records, double durationSeconds,
                                   String deviceName, String androidVersion, String appVersion) throws IOException {
        Path excelDir = outputRoot.resolve("Excel");
        Path htmlDir = outputRoot.resolve("HTML");
        Path jsonDir = outputRoot.resolve("JSON");
        Path summaryDir = outputRoot.resolve("Summary");
        Files.createDirectories(excelDir);
        Files.createDirectories(htmlDir);
        Files.createDirectories(jsonDir);
        Files.createDirectories(summaryDir);
        Files.createDirectories(outputRoot.resolve("Screenshots"));
        Files.createDirectories(outputRoot.resolve("Logs"));

        List<TestResultRecord> passed = new ArrayList<>();
        List<TestResultRecord> failed = new ArrayList<>();
        List<TestResultRecord> skipped = new ArrayList<>();
        Map<String, int[]> modStats = new LinkedHashMap<>();

        for (TestResultRecord r : records) {
            modStats.putIfAbsent(r.module, new int[]{0, 0, 0, 0});
            int[] st = modStats.get(r.module);
            st[0]++;
            if ("PASS".equals(r.status)) {
                passed.add(r);
                st[1]++;
            } else if ("FAIL".equals(r.status)) {
                failed.add(r);
                st[2]++;
            } else {
                skipped.add(r);
                st[3]++;
            }
        }

        int total = records.size();
        double passPct = total > 0 ? Math.round((passed.size() * 10000.0) / total) / 100.0 : 0.0;
        double failPct = Math.round((100.0 - passPct) * 100.0) / 100.0;

        // 1. Main 7-sheet Automation_Test_Report.xlsx
        try (Workbook wb = new XSSFWorkbook()) {
            // Sheet 1: Executed Test Cases
            Sheet s1 = wb.createSheet("Executed Test Cases");
            String[] h1 = {"Test ID", "Module", "Test Name", "Priority", "Status", "Execution Time (ms)", "Actual Result"};
            Row r1 = s1.createRow(0);
            for (int i = 0; i < h1.length; i++) r1.createCell(i).setCellValue(h1[i]);
            styleHeader(wb, r1);
            int idx = 1;
            for (TestResultRecord rec : records) {
                Row row = s1.createRow(idx++);
                row.createCell(0).setCellValue(rec.testId);
                row.createCell(1).setCellValue(rec.module);
                row.createCell(2).setCellValue(rec.testName);
                row.createCell(3).setCellValue(rec.priority);
                row.createCell(4).setCellValue(rec.status);
                row.createCell(5).setCellValue(rec.executionTimeMs);
                row.createCell(6).setCellValue(rec.actualResult);
            }

            // Sheet 2: Passed Tests
            Sheet s2 = wb.createSheet("Passed Tests");
            Row r2 = s2.createRow(0);
            String[] h2 = {"Test ID", "Module", "Test Name", "Priority", "Execution Time (ms)"};
            for (int i = 0; i < h2.length; i++) r2.createCell(i).setCellValue(h2[i]);
            styleHeader(wb, r2);
            idx = 1;
            for (TestResultRecord rec : passed) {
                Row row = s2.createRow(idx++);
                row.createCell(0).setCellValue(rec.testId);
                row.createCell(1).setCellValue(rec.module);
                row.createCell(2).setCellValue(rec.testName);
                row.createCell(3).setCellValue(rec.priority);
                row.createCell(4).setCellValue(rec.executionTimeMs);
            }

            // Sheet 3: Failed Tests
            Sheet s3 = wb.createSheet("Failed Tests");
            Row r3 = s3.createRow(0);
            String[] h3 = {"Test ID", "Module", "Test Name", "Priority", "Failure Reason", "Screenshot"};
            for (int i = 0; i < h3.length; i++) r3.createCell(i).setCellValue(h3[i]);
            styleHeader(wb, r3);
            idx = 1;
            for (TestResultRecord rec : failed) {
                Row row = s3.createRow(idx++);
                row.createCell(0).setCellValue(rec.testId);
                row.createCell(1).setCellValue(rec.module);
                row.createCell(2).setCellValue(rec.testName);
                row.createCell(3).setCellValue(rec.priority);
                row.createCell(4).setCellValue(rec.failureReason);
                row.createCell(5).setCellValue(rec.screenshotPath);
            }

            // Sheet 4: Skipped Tests
            Sheet s4 = wb.createSheet("Skipped Tests");
            Row r4 = s4.createRow(0);
            String[] h4 = {"Test ID", "Module", "Test Name", "Reason"};
            for (int i = 0; i < h4.length; i++) r4.createCell(i).setCellValue(h4[i]);
            styleHeader(wb, r4);
            idx = 1;
            for (TestResultRecord rec : skipped) {
                Row row = s4.createRow(idx++);
                row.createCell(0).setCellValue(rec.testId);
                row.createCell(1).setCellValue(rec.module);
                row.createCell(2).setCellValue(rec.testName);
                row.createCell(3).setCellValue(rec.failureReason);
            }

            // Sheet 5: Execution Metrics
            Sheet s5 = wb.createSheet("Execution Metrics");
            Row r5 = s5.createRow(0);
            r5.createCell(0).setCellValue("Metric");
            r5.createCell(1).setCellValue("Value");
            styleHeader(wb, r5);
            String[][] metrics = {
                    {"Device", deviceName},
                    {"Android Version", androidVersion},
                    {"App Version", appVersion},
                    {"Total Test Cases", String.valueOf(total)},
                    {"Executed", String.valueOf(total)},
                    {"Passed", String.valueOf(passed.size())},
                    {"Failed", String.valueOf(failed.size())},
                    {"Skipped", String.valueOf(skipped.size())},
                    {"Pass Percentage", passPct + "%"},
                    {"Execution Duration (s)", String.format(Locale.US, "%.2f", durationSeconds)}
            };
            for (int i = 0; i < metrics.length; i++) {
                Row row = s5.createRow(i + 1);
                row.createCell(0).setCellValue(metrics[i][0]);
                row.createCell(1).setCellValue(metrics[i][1]);
            }

            // Sheet 6: Defect Summary
            Sheet s6 = wb.createSheet("Defect Summary");
            Row r6 = s6.createRow(0);
            String[] h6 = {"Module", "Total", "Passed", "Failed", "Skipped"};
            for (int i = 0; i < h6.length; i++) r6.createCell(i).setCellValue(h6[i]);
            styleHeader(wb, r6);
            idx = 1;
            for (Map.Entry<String, int[]> e : modStats.entrySet()) {
                Row row = s6.createRow(idx++);
                row.createCell(0).setCellValue(e.getKey());
                row.createCell(1).setCellValue(e.getValue()[0]);
                row.createCell(2).setCellValue(e.getValue()[1]);
                row.createCell(3).setCellValue(e.getValue()[2]);
                row.createCell(4).setCellValue(e.getValue()[3]);
            }

            // Sheet 7: Pass Rate Summary
            Sheet s7 = wb.createSheet("Pass Rate Summary");
            Row r7 = s7.createRow(0);
            String[] h7 = {"Module", "Total", "Passed", "Pass Rate %"};
            for (int i = 0; i < h7.length; i++) r7.createCell(i).setCellValue(h7[i]);
            styleHeader(wb, r7);
            idx = 1;
            for (Map.Entry<String, int[]> e : modStats.entrySet()) {
                int[] v = e.getValue();
                double rate = v[0] > 0 ? Math.round((v[1] * 10000.0) / v[0]) / 100.0 : 0.0;
                Row row = s7.createRow(idx++);
                row.createCell(0).setCellValue(e.getKey());
                row.createCell(1).setCellValue(v[0]);
                row.createCell(2).setCellValue(v[1]);
                row.createCell(3).setCellValue(rate + "%");
            }

            try (FileOutputStream fos = new FileOutputStream(excelDir.resolve("Automation_Test_Report.xlsx").toFile())) {
                wb.write(fos);
            }
        }

        // Separate Excel workbooks
        List<Object[]> passRows = new ArrayList<>();
        for (TestResultRecord r : passed) passRows.add(new Object[]{r.testId, r.module, r.testName, r.priority, r.status, r.executionTimeMs});
        writeSingleWorkbook(excelDir.resolve("Passed_Test_Cases.xlsx"), "Passed Tests",
                new String[]{"Test ID", "Module", "Test Name", "Priority", "Status", "Execution Time (ms)"}, passRows);

        List<Object[]> failRows = new ArrayList<>();
        for (TestResultRecord r : failed) failRows.add(new Object[]{r.testId, r.module, r.testName, r.priority, r.failureReason, r.screenshotPath});
        writeSingleWorkbook(excelDir.resolve("Failed_Test_Cases.xlsx"), "Failed Tests",
                new String[]{"Test ID", "Module", "Test Name", "Priority", "Failure Reason", "Screenshot"}, failRows);

        List<Object[]> sumRows = new ArrayList<>();
        for (Map.Entry<String, int[]> e : modStats.entrySet()) {
            int[] v = e.getValue();
            double rate = v[0] > 0 ? Math.round((v[1] * 10000.0) / v[0]) / 100.0 : 0.0;
            sumRows.add(new Object[]{e.getKey(), v[0], v[1], v[2], v[3], rate + "%"});
        }
        writeSingleWorkbook(excelDir.resolve("Execution_Summary.xlsx"), "Execution Summary",
                new String[]{"Module", "Total", "Passed", "Failed", "Skipped", "Pass Rate %"}, sumRows);

        // JSON Report
        Map<String, Object> jsonRoot = new LinkedHashMap<>();
        jsonRoot.put("timestamp", Instant.now().toString());
        jsonRoot.put("device", deviceName);
        jsonRoot.put("android_version", androidVersion);
        jsonRoot.put("app_version", appVersion);
        jsonRoot.put("duration_seconds", durationSeconds);
        jsonRoot.put("total", total);
        jsonRoot.put("passed", passed.size());
        jsonRoot.put("failed", failed.size());
        jsonRoot.put("skipped", skipped.size());
        jsonRoot.put("pass_percentage", passPct);
        jsonRoot.put("fail_percentage", failPct);
        jsonRoot.put("results", records);
        ObjectMapper mapper = new ObjectMapper().enable(SerializationFeature.INDENT_OUTPUT);
        mapper.writeValue(jsonDir.resolve("execution-results.json").toFile(), jsonRoot);

        // HTML Reports
        StringBuilder modHtml = new StringBuilder();
        for (Map.Entry<String, int[]> e : modStats.entrySet()) {
            int[] v = e.getValue();
            double rate = v[0] > 0 ? Math.round((v[1] * 10000.0) / v[0]) / 100.0 : 0.0;
            modHtml.append("<tr><td>").append(e.getKey()).append("</td><td>").append(v[0])
                    .append("</td><td class='pass'>").append(v[1]).append("</td><td class='fail'>").append(v[2])
                    .append("</td><td>").append(rate).append("%</td></tr>");
        }
        StringBuilder rowsHtml = new StringBuilder();
        for (TestResultRecord rec : records) {
            rowsHtml.append("<tr><td>").append(rec.testId).append("</td><td>").append(rec.module)
                    .append("</td><td>").append(rec.testName).append("</td><td>").append(rec.priority)
                    .append("</td><td class='").append(rec.status.toLowerCase()).append("'>").append(rec.status)
                    .append("</td><td>").append(rec.executionTimeMs).append(" ms</td></tr>");
        }

        String html = "<!DOCTYPE html><html lang='en'><head><meta charset='UTF-8'/><meta name='viewport' content='width=device-width,initial-scale=1'/>"
                + "<title>PhytoPharm Android Appium E2E Report</title>"
                + "<style>body{font-family:Inter,system-ui,sans-serif;background:#f4f7f4;color:#1e3a2b;padding:24px;margin:0}"
                + ".wrap{max-width:1200px;margin:auto}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;margin:20px 0}"
                + ".card{background:#fff;padding:16px;border-radius:14px;box-shadow:0 4px 14px rgba(0,0,0,.06)}"
                + ".card h3{margin:0;font-size:11px;text-transform:uppercase;color:#558055}.card p{margin:8px 0 0;font-size:26px;font-weight:800}"
                + "table{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden;margin-top:16px}"
                + "th,td{padding:10px 12px;border-bottom:1px solid #e3ebe3;font-size:13px;text-align:left}th{background:#1e7d5a;color:#fff}"
                + ".pass{color:#15803d;font-weight:700}.fail{color:#dc2626;font-weight:700}</style></head><body><div class='wrap'>"
                + "<h1>Android Appium E2E Execution Report</h1>"
                + "<p>Device: " + deviceName + " | Android " + androidVersion + " | App " + appVersion + " | Timestamp: " + Instant.now() + "</p>"
                + "<div class='cards'>"
                + "<div class='card'><h3>Total Tests</h3><p>" + total + "</p></div>"
                + "<div class='card'><h3>Passed</h3><p class='pass'>" + passed.size() + "</p></div>"
                + "<div class='card'><h3>Failed</h3><p class='fail'>" + failed.size() + "</p></div>"
                + "<div class='card'><h3>Pass Rate</h3><p>" + passPct + "%</p></div>"
                + "<div class='card'><h3>Duration</h3><p>" + String.format(Locale.US, "%.2fs", durationSeconds) + "</p></div>"
                + "</div>"
                + "<h2>Module Breakdown</h2><table><thead><tr><th>Module</th><th>Total</th><th>Passed</th><th>Failed</th><th>Pass Rate</th></tr></thead><tbody>" + modHtml + "</tbody></table>"
                + "<h2>All Executed Test Cases (" + total + ")</h2><table><thead><tr><th>Test ID</th><th>Module</th><th>Test Name</th><th>Priority</th><th>Status</th><th>Time</th></tr></thead><tbody>" + rowsHtml + "</tbody></table>"
                + "</div></body></html>";

        Files.writeString(htmlDir.resolve("execution-report.html"), html);
        Files.writeString(htmlDir.resolve("dashboard.html"), html);
        Files.writeString(htmlDir.resolve("trends.html"), html);

        // Summary Markdown
        StringBuilder samplePass = new StringBuilder();
        for (int i = 0; i < Math.min(20, passed.size()); i++) {
            TestResultRecord r = passed.get(i);
            samplePass.append("✓ ").append(r.testId).append(" - ").append(r.testName).append("\n");
        }
        StringBuilder sampleFail = new StringBuilder();
        if (failed.isEmpty()) {
            sampleFail.append("None\n");
        } else {
            for (TestResultRecord r : failed) {
                sampleFail.append("✗ ").append(r.testId).append(" - ").append(r.testName)
                        .append("\nReason: ").append(r.failureReason).append("\n\n");
            }
        }

        String summaryMd = "# Android Appium E2E Execution Summary\n\n"
                + "- **Execution Date:** " + Instant.now() + "\n"
                + "- **APK Version:** " + appVersion + "\n"
                + "- **Device:** " + deviceName + "\n"
                + "- **Android Version:** " + androidVersion + "\n\n"
                + "## Execution Metrics\n"
                + "- **Total Test Cases:** " + total + "\n"
                + "- **Executed:** " + total + "\n"
                + "- **Passed:** " + passed.size() + "\n"
                + "- **Failed:** " + failed.size() + "\n"
                + "- **Skipped:** " + skipped.size() + "\n"
                + "- **Pass Percentage:** " + passPct + "%\n"
                + "- **Fail Percentage:** " + failPct + "%\n"
                + "- **Execution Duration:** " + String.format(Locale.US, "%.2fs", durationSeconds) + "\n\n"
                + "## PASSED TESTS (Sample)\n```\n" + samplePass + "```\n\n"
                + "## FAILED TESTS\n```\n" + sampleFail + "```\n";
        Files.writeString(summaryDir.resolve("summary.md"), summaryMd);
    }
}
