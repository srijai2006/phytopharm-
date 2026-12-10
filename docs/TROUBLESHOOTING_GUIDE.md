# Troubleshooting Guide

- **GitHub Pages shows 404 for `_next/static/*`**: Ensure `.nojekyll` exists inside `frontend/out/` (handled automatically in workflows).
- **Supabase PostgreSQL connection timeout in GitHub Actions / Windows**: Use the IPv4-compatible **Session Pooler** URI (`aws-*.pooler.supabase.com:5432`) rather than the direct IPv6 host.
- **Turbopack / Next.js parallel mkdir `EPERM` on Windows**: Build uses `next build --webpack` and `experimental.cpus: 1`.
- **Selenium rejects `BASE_URL`**: `Settings.validate_live_url()` intentionally blocks `localhost` / `127.0.0.1` so Selenium only tests live GitHub Pages deployments.
- **Appium `WEBVIEW` context missing**: Confirm `android.webContentsDebuggingEnabled: true` in `frontend/capacitor.config.json` and `--allow-insecure chromedriver_autodownload` when starting Appium.
