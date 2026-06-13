import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.logging import setup_logging
from app.api import auth, system, resources

logger = logging.getLogger(__name__)
setup_logging()

app = FastAPI(
    title="CI/CD Platform API",
    description="CI/CD Platform Backend API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled exception: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"code": -1, "message": "Internal server error"},
    )


app.include_router(auth.router)
app.include_router(system.router)
app.include_router(resources.router)


@app.get("/")
async def root():
    return {"message": "CI/CD Platform API", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    logger.info("Starting server on 0.0.0.0:8080 (env=%s)", settings.ENV)
    uvicorn.run(app, host="0.0.0.0", port=8080)
