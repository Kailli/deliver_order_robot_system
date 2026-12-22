from pathlib import Path

from fastapi import APIRouter, Depends, FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.api.auth import require_role
from app.api.auth import router as auth_router
from app.core.database import Database
from app.models.identity import RoleName

app = FastAPI(title="Deliver Order Robot System", version="0.1.0")
api = APIRouter(prefix="/api/v1")
api.include_router(auth_router)
dashboard_path = Path(__file__).resolve().parents[2] / "admin_dashboard" / "dist"
if dashboard_path.is_dir():
    app.mount(
        "/dashboard-assets",
        StaticFiles(directory=dashboard_path),
        name="dashboard-assets",
    )


@app.get("/", include_in_schema=False)
def dashboard() -> FileResponse:
    page = dashboard_path / "index.html"
    if not page.is_file():
        raise HTTPException(
            503, "Build the dashboard with npm --prefix admin_dashboard run build."
        )
    return FileResponse(page, headers={"Cache-Control": "no-cache"})


@app.get("/health/live", tags=["Health"])
def live() -> dict[str, str]:
    return {"status": "ok"}


@app.get(
    "/health/ready",
    tags=["Health"],
    responses={503: {"description": "Database unavailable"}},
)
def ready(db: Database) -> dict[str, str]:
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        raise HTTPException(503, "Database unavailable") from exc
    return {"status": "ready"}


@api.get(
    "/kitchen/access",
    tags=["Kitchen"],
    dependencies=[Depends(require_role(RoleName.KITCHEN, RoleName.ADMIN))],
)
def kitchen_access() -> dict[str, str]:
    return {"status": "authorized"}


app.include_router(api)
