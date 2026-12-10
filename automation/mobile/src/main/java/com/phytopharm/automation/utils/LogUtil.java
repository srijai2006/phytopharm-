package com.phytopharm.automation.utils;

import java.io.BufferedWriter;
import java.io.FileWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;

public class LogUtil {
    public static void appendLog(Path logDir, String filename, String line) {
        try {
            Files.createDirectories(logDir);
            try (BufferedWriter bw = new BufferedWriter(new FileWriter(logDir.resolve(filename).toFile(), true))) {
                bw.write(Instant.now() + " " + line);
                bw.newLine();
            }
        } catch (IOException ignored) {
        }
    }
}
