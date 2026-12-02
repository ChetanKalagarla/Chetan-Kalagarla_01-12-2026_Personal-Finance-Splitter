from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routes import auth, groups, expenses, settlements, dashboard, reports, ai

app = FastAPI(
    title=settings.APP_NAME,
    description="Personal Finance and Expense Splitting API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(auth.router)
app.include_router(groups.router)
app.include_router(expenses.router)
app.include_router(settlements.router)
app.include_router(dashboard.router)
app.include_router(reports.router)
app.include_router(ai.router)

@app.get("/")
def root():
    return {
        "message": "Welcome to SplitMate AI API",
        "status": "running",
        "version": "1.0.0"
    }

@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "environment": settings.APP_ENV
    }






