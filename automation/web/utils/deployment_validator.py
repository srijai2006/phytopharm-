import re
import sys
import json
from urllib.parse import urljoin
import requests
from automation.web.config.settings import Settings


def verify_live_deployment() -> dict:
    base_url = Settings.validate_live_url()
    resp = requests.get(base_url, timeout=20)
    if resp.status_code != 200:
        raise RuntimeError(f"Deployment HTTP check failed: {base_url} returned {resp.status_code}")

    html = resp.text
    if len(html.strip()) < 100 or "<html" not in html.lower():
        raise RuntimeError("Deployment HTML validation failed: main page did not render properly")

    css_assets = re.findall(r'href=["\']([^"\']+\.css[^"\']*)["\']', html)
    js_assets = re.findall(r'src=["\']([^"\']+\.js[^"\']*)["\']', html)

    checked_css = []
    for asset in css_assets[:10]:
        url = urljoin(base_url, asset)
        r = requests.get(url, timeout=15)
        if r.status_code != 200:
            raise RuntimeError(f"CSS asset failed ({r.status_code}): {url}")
        checked_css.append(url)

    checked_js = []
    for asset in js_assets[:10]:
        url = urljoin(base_url, asset)
        r = requests.get(url, timeout=15)
        if r.status_code != 200:
            raise RuntimeError(f"JS asset failed ({r.status_code}): {url}")
        checked_js.append(url)

    diagnostics = {
        "base_url": base_url,
        "http_status": resp.status_code,
        "css_assets_verified": len(checked_css),
        "js_assets_verified": len(checked_js),
        "status": "PASS",
    }
    print(json.dumps(diagnostics, indent=2))
    return diagnostics


if __name__ == "__main__":
    try:
        verify_live_deployment()
    except Exception as exc:
        print(f"DEPLOYMENT VALIDATION FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
