# PhytoPharm - Siddha Medicine Intelligence Platform

Monorepo containing the Next.js frontend, FastAPI Python backend, GitHub Actions workflows, and Appium mobile automation framework.

## Repository Structure

```text
phytopharam-mobile/
├── frontend/       # Next.js web application (deployable to Vercel)
├── backend/        # FastAPI Python backend (intelligence & notifications APIs)
├── automation/     # Appium + Java + TestNG Android automation framework
└── .github/        # GitHub Actions CI/CD workflows
```

## Frontend Setup (`frontend/`)

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL` to your backend URL (defaults to `http://localhost:8000` locally):
   ```bash
   cd frontend
   cp .env.example .env.local
   npm install
   npm run dev
   ```
2. Production build:
   ```bash
   npm run build
   ```
   When deploying to Vercel, set the Root Directory to `frontend` and configure `NEXT_PUBLIC_API_URL` in Vercel Environment Variables.

## Backend Setup (`backend/`)

1. Create a virtual environment, install dependencies, and configure environment variables from `.env.example`:
   ```bash
   cd backend
   python -m venv venv
   # Activate venv, then:
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```
2. CORS allows `http://localhost:3000`, `http://127.0.0.1:3000`, `https://*.vercel.app`, and any comma-separated origins in `ALLOWED_ORIGINS`.
