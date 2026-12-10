# CI/CD Execution Guide

Six GitHub Actions workflows automate build, deployment, security, load testing, web E2E, mobile E2E, and GitHub Pages portal publishing:

| Workflow Name | File | Purpose |
|---|---|---|
| **Selenium QA** | `.github/workflows/deploy-and-test.yml` | Builds static web app, deploys to GitHub Pages, validates HTTP 200/CSS/JS, runs 470 Selenium Chrome tests against live `BASE_URL`, generates Excel/HTML/JSON/Markdown reports |
| **Passive Security QA** | `.github/workflows/security-review.yml` | Runs Semgrep, Trivy, Gitleaks, and 485 SAST/DAST/API checks; publishes `Vulnerability Test Results/` |
| **k6 Load QA** | `.github/workflows/k6-load-qa.yml` | Starts FastAPI and executes k6 baseline load test (100 VUs for 1 min) |
| **Appium QA** | `.github/workflows/android-e2e.yml` | Builds Capacitor Android APK, launches Pixel 5 API 33 emulator, starts Appium, runs 510 TestNG+Appium E2E tests |
| **Deploy Mobile Automation Reports to GitHub Pages** | `.github/workflows/deploy-mobile-reports.yml` | Publishes `reports/latest/` and `reports/history/build-N/` |
| **Deploy Master QA & Security Portal to GitHub Pages** | `.github/workflows/deploy-portal.yml` | Publishes unified `qa-portal/` + live web app + all 4 test category reports |

## Failure Gates
- **Selenium QA**: fails if deployment validation fails, pass rate `< 95%`, or critical failure rate `> 5%`.
- **Appium QA**: fails if emulator/APK/Appium setup fails, pass rate `< 95%`, or critical failure rate `> 5%`.
- **Passive Security QA**: fails only when Critical vulnerabilities or test failures are found.
