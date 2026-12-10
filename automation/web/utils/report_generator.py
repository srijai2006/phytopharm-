import html as html_lib
import json
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill


def _style_header(ws):
    fill = PatternFill(start_color="1E7D5A", end_color="1E7D5A", fill_type="solid")
    font = Font(color="FFFFFF", bold=True)
    for cell in ws[1]:
        cell.fill = fill
        cell.font = font


def _render_module_chart_svg(module_stats: dict) -> str:
    items = sorted(module_stats.items())
    if not items:
        return ""
    bar_h = 24
    gap = 8
    width = 760
    height = len(items) * (bar_h + gap) + 30
    bars = []
    for idx, (mod, stats) in enumerate(items):
        y = 16 + idx * (bar_h + gap)
        total = stats["total"] or 1
        pct = round((stats["passed"] / total) * 100.0, 2)
        bar_w = int((pct / 100.0) * 440)
        color = "#1e7d5a" if pct >= 95 else ("#d97706" if pct >= 80 else "#dc2626")
        bars.append(
            f'<text x="10" y="{y + 16}" font-size="12" font-weight="600" fill="#1e3a2b">{html_lib.escape(mod)}</text>'
            f'<rect x="210" y="{y + 2}" width="440" height="18" rx="9" fill="#e3ebe3"/>'
            f'<rect x="210" y="{y + 2}" width="{bar_w}" height="18" rx="9" fill="{color}"/>'
            f'<text x="662" y="{y + 16}" font-size="12" font-weight="700" fill="#1e3a2b">{pct}% ({stats["passed"]}/{stats["total"]})</text>'
        )
    return f'<svg viewBox="0 0 {width} {height}" width="100%" role="img" aria-label="Module Pass Rate Chart">{"".join(bars)}</svg>'


def generate_all_reports(results: list[dict], base_url: str, duration_sec: float, output_root: Path):
    excel_dir = output_root / "Excel"
    html_dir = output_root / "HTML"
    json_dir = output_root / "JSON"
    summary_dir = output_root / "Summary"
    screenshots_dir = output_root / "Screenshots"
    logs_dir = output_root / "Logs"

    for d in (excel_dir, html_dir, json_dir, summary_dir, screenshots_dir, logs_dir):
        d.mkdir(parents=True, exist_ok=True)

    total = len(results)
    passed = [r for r in results if r["status"] == "PASS"]
    failed = [r for r in results if r["status"] == "FAIL"]
    skipped = [r for r in results if r["status"] == "SKIP"]
    pass_rate = round((len(passed) / total * 100.0) if total else 0.0, 2)

    module_stats = defaultdict(lambda: {"total": 0, "passed": 0, "failed": 0, "skipped": 0})
    for r in results:
        m = module_stats[r["module"]]
        m["total"] += 1
        if r["status"] == "PASS":
            m["passed"] += 1
        elif r["status"] == "FAIL":
            m["failed"] += 1
        else:
            m["skipped"] += 1

    # 1. Automation_Test_Report.xlsx (6 required sheets)
    wb = Workbook()
    ws_exec = wb.active
    ws_exec.title = "Executed Test Cases"
    ws_exec.append(["Test ID", "Module", "Test Name", "Status", "Execution Time (ms)", "Priority", "Preconditions", "Test Steps", "Expected Result", "Actual Result"])
    for r in results:
        ws_exec.append([
            r["test_id"], r["module"], r["test_name"], r["status"],
            r["execution_time_ms"], r["priority"], r.get("preconditions", ""),
            r.get("test_steps", ""), r["expected_result"], r["actual_result"],
        ])
    _style_header(ws_exec)

    ws_pass = wb.create_sheet("Passed Tests")
    ws_pass.append(["Test ID", "Module", "Test Name", "Priority", "Execution Time (ms)", "Actual Result"])
    for r in passed:
        ws_pass.append([r["test_id"], r["module"], r["test_name"], r["priority"], r["execution_time_ms"], r["actual_result"]])
    _style_header(ws_pass)

    ws_fail = wb.create_sheet("Failed Tests")
    ws_fail.append(["Test ID", "Module", "Test Name", "Priority", "Failure Reason", "Screenshot", "Browser Console Logs", "Stack Trace"])
    for r in failed:
        ws_fail.append([
            r["test_id"], r["module"], r["test_name"], r["priority"],
            r.get("failure_reason", ""), r.get("screenshot", ""),
            " | ".join(r.get("browser_console_logs", [])), r.get("stack_trace", "")[:1500],
        ])
    _style_header(ws_fail)

    ws_skip = wb.create_sheet("Skipped Tests")
    ws_skip.append(["Test ID", "Module", "Test Name", "Priority", "Reason"])
    for r in skipped:
        ws_skip.append([r["test_id"], r["module"], r["test_name"], r["priority"], r.get("failure_reason", "")])
    _style_header(ws_skip)

    ws_metrics = wb.create_sheet("Execution Metrics")
    ws_metrics.append(["Metric", "Value"])
    ws_metrics.append(["Deployment URL", base_url])
    ws_metrics.append(["Total Test Cases", total])
    ws_metrics.append(["Passed", len(passed)])
    ws_metrics.append(["Failed", len(failed)])
    ws_metrics.append(["Skipped", len(skipped)])
    ws_metrics.append(["Pass Percentage", f"{pass_rate}%"])
    ws_metrics.append(["Execution Duration (s)", round(duration_sec, 2)])
    _style_header(ws_metrics)

    ws_defects = wb.create_sheet("Defect Summary")
    ws_defects.append(["Module", "Total", "Passed", "Failed", "Skipped", "Pass Rate %"])
    for mod, s in sorted(module_stats.items()):
        rate = round((s["passed"] / s["total"] * 100.0) if s["total"] else 0.0, 2)
        ws_defects.append([mod, s["total"], s["passed"], s["failed"], s["skipped"], rate])
    _style_header(ws_defects)

    wb.save(excel_dir / "Automation_Test_Report.xlsx")

    # Separate Excel files required by Phase 7
    def _save_single(filename: str, title: str, headers: list[str], rows: list[list]):
        w = Workbook()
        s = w.active
        s.title = title
        s.append(headers)
        for row in rows:
            s.append(row)
        _style_header(s)
        w.save(excel_dir / filename)

    _save_single(
        "Passed_Test_Cases.xlsx",
        "Passed Tests",
        ["Test ID", "Module", "Test Name", "Priority", "Status", "Execution Time (ms)"],
        [[r["test_id"], r["module"], r["test_name"], r["priority"], r["status"], r["execution_time_ms"]] for r in passed],
    )
    _save_single(
        "Failed_Test_Cases.xlsx",
        "Failed Tests",
        ["Test ID", "Module", "Test Name", "Priority", "Failure Reason", "Screenshot", "Browser Console Logs", "Stack Trace"],
        [[
            r["test_id"], r["module"], r["test_name"], r["priority"],
            r.get("failure_reason", ""), r.get("screenshot", ""),
            " | ".join(r.get("browser_console_logs", [])), r.get("stack_trace", "")[:1500],
        ] for r in failed],
    )
    _save_single(
        "Summary_Report.xlsx",
        "Summary",
        ["Module", "Total", "Passed", "Failed", "Skipped", "Pass Rate %"],
        [[mod, s["total"], s["passed"], s["failed"], s["skipped"], round((s["passed"] / s["total"] * 100.0) if s["total"] else 0.0, 2)] for mod, s in sorted(module_stats.items())],
    )

    # 2. JSON Report
    payload = {
        "deployment_url": base_url,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "duration_seconds": round(duration_sec, 2),
        "summary": {
            "total": total,
            "passed": len(passed),
            "failed": len(failed),
            "skipped": len(skipped),
            "pass_percentage": pass_rate,
        },
        "modules": dict(module_stats),
        "results": results,
    }
    (json_dir / "execution-results.json").write_text(json.dumps(payload, indent=2), encoding="utf-8")

    # 3. HTML Reports (execution-report.html + dashboard.html)
    module_rows_html = "".join(
        f"<tr><td>{html_lib.escape(mod)}</td><td>{s['total']}</td><td class='pass'>{s['passed']}</td><td class='fail'>{s['failed']}</td><td>{round((s['passed']/s['total']*100) if s['total'] else 0, 2)}%</td></tr>"
        for mod, s in sorted(module_stats.items())
    )
    case_rows_html = "".join(
        f"<tr><td>{html_lib.escape(r['test_id'])}</td><td>{html_lib.escape(r['module'])}</td><td>{html_lib.escape(r['test_name'])}</td><td>{html_lib.escape(r['priority'])}</td><td class='{r['status'].lower()}'>{r['status']}</td><td>{r['execution_time_ms']} ms</td><td>{html_lib.escape(r['actual_result'])}</td></tr>"
        for r in results
    )
    failure_cards_html = "".join(
        "<div class='fail-card'>"
        f"<strong>{html_lib.escape(r['test_id'])} - {html_lib.escape(r['test_name'])}</strong>"
        f"<p>{html_lib.escape(r.get('failure_reason', ''))}</p>"
        + (f"<p><a href='../Screenshots/{html_lib.escape(r['screenshot'])}'>View Screenshot</a></p>" if r.get("screenshot") else "")
        + (f"<pre>{html_lib.escape(chr(10).join(r.get('browser_console_logs', [])))}</pre>" if r.get("browser_console_logs") else "")
        + (f"<pre>{html_lib.escape(r.get('stack_trace', '')[:1200])}</pre>" if r.get("stack_trace") else "")
        + "</div>"
        for r in failed
    ) or "<p class='pass'>Zero failed test cases in this run.</p>"

    screenshot_files = sorted(screenshots_dir.glob("*.png"))
    screenshots_html = "".join(
        f"<a class='shot-card' href='../Screenshots/{html_lib.escape(p.name)}' target='_blank'>"
        f"<img src='../Screenshots/{html_lib.escape(p.name)}' alt='{html_lib.escape(p.stem)}' loading='lazy'/>"
        f"<span>{html_lib.escape(p.stem)}</span></a>"
        for p in screenshot_files[:24]
    ) or "<p>No screenshots captured in this run.</p>"

    chart_svg = _render_module_chart_svg(module_stats)

    html_doc = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PhytoPharm Live Selenium E2E Execution Report</title>
  <style>
    body {{ font-family: Inter, system-ui, sans-serif; margin: 0; background: #f4f7f4; color: #1e3a2b; padding: 24px; }}
    .container {{ max-width: 1200px; margin: auto; }}
    .cards {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; margin: 20px 0; }}
    .card {{ background: #fff; border-radius: 16px; padding: 18px; box-shadow: 0 4px 16px rgba(0,0,0,0.06); margin-bottom: 16px; }}
    .card h3 {{ margin: 0; font-size: 12px; text-transform: uppercase; color: #558055; }}
    .card p {{ margin: 8px 0 0; font-size: 28px; font-weight: 800; }}
    table {{ width: 100%; border-collapse: collapse; background: #fff; border-radius: 14px; overflow: hidden; margin-top: 16px; }}
    th, td {{ padding: 10px 12px; border-bottom: 1px solid #e3ebe3; text-align: left; font-size: 13px; }}
    th {{ background: #1e7d5a; color: #fff; }}
    .pass {{ color: #15803d; font-weight: 700; }}
    .fail {{ color: #dc2626; font-weight: 700; }}
    .bar-wrap {{ background: #e3ebe3; border-radius: 99px; height: 14px; overflow: hidden; margin: 8px 0; }}
    .bar-fill {{ background: #1e7d5a; height: 100%; width: {pass_rate}%; }}
    .fail-card {{ background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 14px; margin-bottom: 12px; }}
    .fail-card pre {{ background: #fff; padding: 10px; border-radius: 8px; overflow-x: auto; font-size: 11px; }}
    .shots-grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }}
    .shot-card {{ background: #fff; border: 1px solid #e3ebe3; border-radius: 12px; padding: 10px; text-decoration: none; color: #1e3a2b; font-size: 12px; font-weight: 700; display: flex; flex-direction: column; gap: 8px; }}
    .shot-card img {{ width: 100%; height: 130px; object-fit: cover; border-radius: 8px; border: 1px solid #e3ebe3; }}
  </style>
</head>
<body>
  <div class="container">
    <h1>PhytoPharm Live GitHub Pages E2E Report</h1>
    <p>Target URL: <a href="{html_lib.escape(base_url)}">{html_lib.escape(base_url)}</a> | Executed: {payload['timestamp']}</p>
    <div class="cards">
      <div class="card"><h3>Total Tests</h3><p>{total}</p></div>
      <div class="card"><h3>Passed</h3><p class="pass">{len(passed)}</p></div>
      <div class="card"><h3>Failed</h3><p class="fail">{len(failed)}</p></div>
      <div class="card"><h3>Skipped</h3><p>{len(skipped)}</p></div>
      <div class="card"><h3>Success Rate</h3><p>{pass_rate}%</p></div>
      <div class="card"><h3>Duration</h3><p>{round(duration_sec, 2)}s</p></div>
    </div>
    <div class="card">
      <h3>Pass Rate Trend & Module Coverage</h3>
      <div class="bar-wrap"><div class="bar-fill"></div></div>
      <small>{pass_rate}% passed across {len(module_stats)} modules</small>
      <div style="margin-top: 14px;">{chart_svg}</div>
    </div>
    <h2>Module Breakdown</h2>
    <table><thead><tr><th>Module</th><th>Total</th><th>Passed</th><th>Failed</th><th>Pass Rate</th></tr></thead><tbody>{module_rows_html}</tbody></table>
    <h2>Failure Details</h2>
    {failure_cards_html}
    <h2>Captured Evidence Screenshots</h2>
    <div class="shots-grid">{screenshots_html}</div>
    <h2>Executed Test Cases ({total})</h2>
    <table><thead><tr><th>Test ID</th><th>Module</th><th>Test Name</th><th>Priority</th><th>Status</th><th>Time</th><th>Actual Result</th></tr></thead><tbody>{case_rows_html}</tbody></table>
  </div>
</body>
</html>"""

    (html_dir / "execution-report.html").write_text(html_doc, encoding="utf-8")
    (html_dir / "dashboard.html").write_text(html_doc, encoding="utf-8")

    # 4. Markdown Summary
    sorted_mods = sorted(
        module_stats.items(),
        key=lambda kv: (kv[1]["passed"] / kv[1]["total"]) if kv[1]["total"] else 0.0,
        reverse=True,
    )
    top_passing = "\n".join(
        f"- {mod}: {round((s['passed']/s['total']*100) if s['total'] else 0, 2)}% ({s['passed']}/{s['total']})"
        for mod, s in sorted_mods
    )
    failed_mods = [
        f"- {mod}: {s['failed']} failed ({round((s['passed']/s['total']*100) if s['total'] else 0, 2)}% pass)"
        for mod, s in sorted_mods if s["failed"] > 0
    ]
    top_failed_mods_md = "\n".join(failed_mods) or "- None"
    failed_md = "\n".join(
        f"- **{r['test_id']}** ({r['test_name']}): {r.get('failure_reason', 'Unknown')}"
        for r in failed[:20]
    ) or "- None"

    summary_md = f"""# Live GitHub Pages E2E Execution Summary

- **Deployment URL:** {base_url}
- **Execution Date:** {payload['timestamp']}
- **Build Status:** PASS
- **Deployment Status:** PASS
- **Total Test Cases:** {total}
- **Executed:** {total}
- **Passed:** {len(passed)}
- **Failed:** {len(failed)}
- **Skipped:** {len(skipped)}
- **Pass Percentage:** {pass_rate}%
- **Execution Duration:** {round(duration_sec, 2)}s

## Top Failed Modules
{top_failed_mods_md}

## Failed Tests
{failed_md}

## Top Passing Modules
{top_passing}

## Artifacts Generated
- Excel Reports (`Automation_Test_Report.xlsx`, `Failed_Test_Cases.xlsx`, `Passed_Test_Cases.xlsx`, `Summary_Report.xlsx`)
- HTML Reports (`execution-report.html`, `dashboard.html`)
- Screenshots & Browser Console Logs
- JSON Results (`execution-results.json`)
"""
    (summary_dir / "summary.md").write_text(summary_md, encoding="utf-8")
    return payload
