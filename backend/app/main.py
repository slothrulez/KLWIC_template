"""
VyapaarMitra AI - Main Backend Application

This module initializes the FastAPI application, loads backend-only
environment variables, configures CORS for the Vite frontend, preserves the
starter health endpoints, and mounts the AI Business Detective router.
"""

import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers.detective import router as detective_router
from .store import init_db

# Load environment variables from backend/.env if present (keeps keys server-side)
load_dotenv()

# Ensure the SQLite investigations table exists on startup
init_db()

# Initialize the FastAPI app with basic project metadata.
# These details also appear automatically in the Swagger docs at /docs.
app = FastAPI(
    title="VyapaarMitra AI API",
    description="Backend API for the VyapaarMitra AI multi-business analytics platform.",
    version="0.2.0",
)

# Configure CORS for local frontend development (can be customized via .env)
raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register feature routers
app.include_router(detective_router)


@app.get("/")
def read_root():
    """
    Root endpoint.
    Returns a simple welcome message to confirm the API is reachable.
    """
    return {
        "message": "Welcome to VyapaarMitra AI API",
        "status": "running",
    }


@app.get("/health")
def health_check():
    """
    Health check endpoint.
    Useful for monitoring tools or frontend apps to verify that the service is healthy.
    """
    return {
        "status": "healthy",
        "service": "vyapaarmitra-ai-backend",
    }
