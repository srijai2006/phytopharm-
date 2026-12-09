import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes.intelligence import router as intelligence_router
from app.api.routes.notifications import router as notifications_router

load_dotenv()

app = FastAPI(
    title="PhytoPharm API",
    description="API for PhytoPharm - Siddha Medicine Intelligence Platform",
    version="1.0.0"
)

# CORS configuration: allow local dev, Capacitor mobile, custom ALLOWED_ORIGINS, and Vercel deployments
allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost",
    "https://localhost",
    "capacitor://localhost",
]
extra_origins = os.getenv("ALLOWED_ORIGINS", "")
if extra_origins:
    allowed_origins.extend(
        origin.strip() for origin in extra_origins.split(",") if origin.strip()
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"^https://.*\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(intelligence_router, prefix="/api/v1/intelligence", tags=["Intelligence"])
app.include_router(notifications_router, prefix="/api/v1/notifications", tags=["Notifications"])

@app.get("/")
def read_root():
    return {"message": "Welcome to the PhytoPharm API!"}

@app.get("/health")
def health_check():
    return {"status": "ok"}
