import os
import time
from collections import defaultdict, deque
from dotenv import load_dotenv
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

load_dotenv()

from app.db.database import Base, engine, DB_BACKEND
from app.api.routes.intelligence import router as intelligence_router
from app.api.routes.notifications import router as notifications_router
from app.api.routes.auth import router as auth_router
from app.api.routes.profile import router as profile_router
from app.api.routes.prescriptions import router as prescriptions_router
from app.api.routes.consultations import router as consultations_router
from app.api.routes.herbs import router as herbs_router

# Initialize database tables safely
try:
    Base.metadata.create_all(bind=engine)
except Exception as exc:
    print(f"Database schema init skipped/deferred: {exc}")

app = FastAPI(
    title="PhytoPharm API",
    description="API for PhytoPharm - Siddha Medicine Intelligence Platform",
    version="2.0.0",
)

# Sliding-window rate limiting on auth endpoints to prevent brute-force attacks
_AUTH_RATE_BUCKETS: dict[str, deque] = defaultdict(deque)
AUTH_RATE_LIMIT = int(os.getenv("AUTH_RATE_LIMIT_PER_MIN", "30"))

@app.middleware("http")
async def security_headers_and_rate_limit(request: Request, call_next):
    # Enforce rate limit on sensitive auth endpoints unless explicitly disabled for benchmark
    if request.url.path.startswith("/api/v1/auth/") and os.getenv("DISABLE_AUTH_RATE_LIMIT") != "1":
        client_ip = request.client.host if request.client else "unknown"
        now = time.time()
        bucket = _AUTH_RATE_BUCKETS[client_ip]
        while bucket and now - bucket[0] > 60:
            bucket.popleft()
        if len(bucket) >= AUTH_RATE_LIMIT:
            return JSONResponse(status_code=429, content={"detail": "Too many authentication requests"})
        bucket.append(now)

    response: Response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=()"
    response.headers["Content-Security-Policy"] = "default-src 'self'; frame-ancestors 'none'"
    if request.url.path.startswith("/api/v1/auth"):
        response.headers["Cache-Control"] = "no-store"
    return response

allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost",
    "https://localhost",
    "capacitor://localhost",
    "https://srijai2006.github.io",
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
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

# Register API routes
app.include_router(auth_router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(profile_router, prefix="/api/v1/profile", tags=["Profile"])
app.include_router(prescriptions_router, prefix="/api/v1/prescriptions", tags=["Prescriptions"])
app.include_router(consultations_router, prefix="/api/v1/consultations", tags=["Consultations"])
app.include_router(herbs_router, prefix="/api/v1/herbs", tags=["Herbs"])
app.include_router(intelligence_router, prefix="/api/v1/intelligence", tags=["Intelligence"])
app.include_router(notifications_router, prefix="/api/v1/notifications", tags=["Notifications"])

@app.get("/")
def read_root():
    return {"message": "Welcome to the PhytoPharm API!", "version": "2.0.0"}

@app.get("/health")
def health_check():
    return {"status": "ok", "database": DB_BACKEND}
