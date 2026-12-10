from typing import List, Dict

ROUTES = [
    "",
    "dashboard/",
    "dashboard/profile/",
    "dashboard/converter/",
    "dashboard/scanner/",
    "dashboard/consult/",
    "dashboard/database/",
    "dashboard/assistant/",
    "dashboard/disease-recommender/",
    "dashboard/interaction-checker/",
    "dashboard/comparison/",
    "dashboard/saved-prescriptions/",
    "dashboard/specialist/",
    "dashboard/research/",
]

DRUGS = ["Metformin", "Paracetamol", "Aspirin", "Amlodipine", "Omeprazole", "Ibuprofen", "Atorvastatin", "Cetirizine", "Amoxicillin", "Losartan"]
DISEASES = ["diabetes", "asthma", "hypertension", "fever", "arthritis"]
HERBS = ["Tulsi", "Turmeric", "Neem", "Ashwagandha"]


def generate_selenium_test_cases() -> List[Dict]:
    cases: List[Dict] = []

    def add_batch(prefix: str, module: str, count: int, priority: str, builder):
        for i in range(1, count + 1):
            item = builder(i)
            cases.append({
                "test_id": f"TC_{prefix}_{i:03d}",
                "module": module,
                "priority": priority,
                "preconditions": item.get("preconditions", "Live GitHub Pages deployment is reachable"),
                "test_steps": item.get("test_steps", "Navigate to target route and verify DOM/behavior"),
                "test_data": str(item.get("payload", {})),
                "expected_result": item.get("expected_result", "Target feature renders and functions without errors"),
                "test_name": item["test_name"],
                "route": item.get("route", ""),
                "check_type": item["check_type"],
                "payload": item.get("payload", {}),
            })

    # 1. Authentication (40)
    add_batch("AUTH", "Authentication", 40, "Critical", lambda i: {
        "test_name": f"Auth flow verification #{i}: " + (
            "Guest Enter Platform CTA" if i % 4 == 1 else
            "Toggle Sign-In / Register panel" if i % 4 == 2 else
            "Sign-In form validation & empty submit guard" if i % 4 == 3 else
            "Registration tab fields & password guard"
        ),
        "route": "",
        "check_type": "auth_ui",
        "payload": {"variant": i % 4},
        "expected_result": "Authentication UI elements render and respond properly",
    })

    # 2. Authorization (40)
    add_batch("AUTHZ", "Authorization", 40, "High", lambda i: {
        "test_name": f"Route access & session state check #{i} on {ROUTES[i % len(ROUTES)] or 'root'}",
        "route": ROUTES[i % len(ROUTES)],
        "check_type": "page_render",
        "payload": {"require_h1": True},
        "expected_result": "Page loads cleanly with valid authorization context",
    })

    # 3. Navigation (30)
    add_batch("NAV", "Navigation", 30, "High", lambda i: {
        "test_name": f"Navigate to route '{ROUTES[i % len(ROUTES)] or 'landing'}' (#{i})",
        "route": ROUTES[i % len(ROUTES)],
        "check_type": "navigation",
        "payload": {},
        "expected_result": "Navigation completes with HTTP 200 and visible heading",
    })

    # 4. UI Validation (50)
    add_batch("UI", "UI Validation", 50, "Medium", lambda i: {
        "test_name": f"UI elements, branding & contrast check #{i} on {ROUTES[i % len(ROUTES)] or 'landing'}",
        "route": ROUTES[i % len(ROUTES)],
        "check_type": "ui_validation",
        "payload": {"check_images_and_text": True},
        "expected_result": "All visible text, headings, and containers render cleanly",
    })

    # 5. Forms (50)
    add_batch("FORM", "Forms", 50, "High", lambda i: {
        "test_name": (
            f"Converter form drug lookup '{DRUGS[i % len(DRUGS)]}' (#{i})" if i % 3 == 1 else
            f"Disease recommender form '{DISEASES[i % len(DISEASES)]}' (#{i})" if i % 3 == 2 else
            f"Interaction checker form '{DRUGS[i % len(DRUGS)]}' (#{i})"
        ),
        "route": (
            "dashboard/converter/" if i % 3 == 1 else
            "dashboard/disease-recommender/" if i % 3 == 2 else
            "dashboard/interaction-checker/"
        ),
        "check_type": "form_interaction",
        "payload": {"drug": DRUGS[i % len(DRUGS)], "disease": DISEASES[i % len(DISEASES)], "variant": i % 3},
        "expected_result": "Form accepts input and renders expected output",
    })

    # 6. CRUD Operations (50)
    add_batch("CRUD", "CRUD Operations", 50, "Critical", lambda i: {
        "test_name": f"Saved Prescriptions & Profile CRUD operation #{i}",
        "route": "dashboard/saved-prescriptions/" if i % 2 == 0 else "dashboard/profile/",
        "check_type": "crud_ui",
        "payload": {"variant": i % 2, "condition": f"Condition-{i}"},
        "expected_result": "Create/Read/Update/Delete controls function cleanly",
    })

    # 7. Input Validation (40)
    add_batch("INPV", "Input Validation", 40, "High", lambda i: {
        "test_name": f"Input boundary & sanitization check #{i} ({'empty' if i % 2 == 0 else 'special chars'})",
        "route": "dashboard/converter/" if i % 2 == 0 else "dashboard/database/",
        "check_type": "input_validation",
        "payload": {"input_value": "" if i % 2 == 0 else "<script>alert(1)</script>"},
        "expected_result": "Invalid or script inputs are safely handled without XSS execution",
    })

    # 8. Error Handling (20)
    add_batch("ERR", "Error Handling", 20, "Medium", lambda i: {
        "test_name": f"Graceful error & console log verification #{i}",
        "route": ROUTES[i % len(ROUTES)],
        "check_type": "console_clean",
        "payload": {},
        "expected_result": "No uncaught runtime exceptions or severe browser console errors",
    })

    # 9. Session Management (20)
    add_batch("SESS", "Session Management", 20, "High", lambda i: {
        "test_name": f"LocalStorage session persistence & logout state #{i}",
        "route": "dashboard/",
        "check_type": "session_storage",
        "payload": {"key": f"qa_session_probe_{i}"},
        "expected_result": "Session state persists across navigation and clears cleanly",
    })

    # 10. File Upload (20)
    add_batch("UPLD", "File Upload", 20, "Medium", lambda i: {
        "test_name": f"Prescription scanner file input presence & accept attribute #{i}",
        "route": "dashboard/scanner/",
        "check_type": "file_upload_check",
        "payload": {},
        "expected_result": "Scanner file upload inputs exist and accept image MIME types",
    })

    # 11. Accessibility (20)
    add_batch("A11Y", "Accessibility", 20, "Medium", lambda i: {
        "test_name": f"Semantic HTML, lang attr & heading hierarchy #{i} on {ROUTES[i % len(ROUTES)] or 'landing'}",
        "route": ROUTES[i % len(ROUTES)],
        "check_type": "accessibility",
        "payload": {},
        "expected_result": "Document defines lang attribute, main/h1 landmark, and accessible controls",
    })

    # 12. Responsive Design (20)
    add_batch("RESP", "Responsive Design", 20, "High", lambda i: {
        "test_name": f"Viewport responsiveness ({'Mobile 390x844' if i % 2 == 1 else 'Desktop 1440x900'}) #{i}",
        "route": ROUTES[i % len(ROUTES)],
        "check_type": "responsive",
        "payload": {"width": 390 if i % 2 == 1 else 1440, "height": 844 if i % 2 == 1 else 900},
        "expected_result": "Zero horizontal overflow and responsive navigation visible",
    })

    # 13. Performance Smoke Tests (20)
    add_batch("PERF", "Performance Smoke Tests", 20, "Medium", lambda i: {
        "test_name": f"Page load & DOMContentLoaded smoke check #{i} on {ROUTES[i % len(ROUTES)] or 'landing'}",
        "route": ROUTES[i % len(ROUTES)],
        "check_type": "perf_smoke",
        "payload": {"max_ms": 8000},
        "expected_result": "Page completes load within performance threshold",
    })

    # 14. Regression (50)
    add_batch("REG", "Regression", 50, "High", lambda i: {
        "test_name": f"End-to-end regression check #{i} for {HERBS[i % len(HERBS)]} / {ROUTES[i % len(ROUTES)] or 'landing'}",
        "route": ROUTES[i % len(ROUTES)],
        "check_type": "regression",
        "payload": {"herb": HERBS[i % len(HERBS)]},
        "expected_result": "Core Siddha module functionality remains intact",
    })

    return cases
