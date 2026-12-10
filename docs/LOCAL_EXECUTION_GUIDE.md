# Local Execution Guide

## 1. Backend (FastAPI + Supabase PostgreSQL)
```bash
cd backend
python -m venv venv
# Windows: .\venv\Scripts\activate  |  Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # Fill SUPABASE_URL, SUPABASE_ANON_KEY, DATABASE_URL, JWT_SECRET
uvicorn main:app --reload --port 8000
```

## 2. Web Frontend (Next.js)
```bash
cd frontend
cp .env.example .env.local   # Fill NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
npm install
npm run dev
```
Open `http://localhost:3000`. Resize browser to `390x844` to test the responsive mobile drawer and bottom navigation bar.

## 3. Android Capacitor App
```bash
cd frontend
CAPACITOR_BUILD=true npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```

## 4. Security & Backend Assessment (485 Tests)
```bash
python security/run_backend_assessment.py
```

## 5. k6 Baseline Load Test (100 Virtual Users / 1 Minute)
```bash
k6 run "Vulnerability Test Results/k6-load-test.js"
```

## 6. Selenium Live E2E Suite (470 Tests against Live URL)
```bash
export BASE_URL="https://srijai2006.github.io/phytopharm-/"
python -m automation.web.utils.deployment_validator
python -m automation.web.tests.run_selenium_suite
```

## 7. Appium Android E2E Suite (510 Tests)
```bash
appium --allow-insecure chromedriver_autodownload
mvn -f automation/mobile/pom.xml test
```
