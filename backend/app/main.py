from fastapi import APIRouter, Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.deps import get_current_user
from app.routers import auth, projects, tasks

app = FastAPI(title="Quản lý công việc API", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(auth.router, prefix="/api/auth", tags=["auth"])

# Mọi router còn lại bắt buộc đăng nhập.
protected = APIRouter(dependencies=[Depends(get_current_user)])
protected.include_router(projects.router, prefix="/projects", tags=["projects"])
protected.include_router(tasks.router, tags=["tasks"])
app.include_router(protected, prefix="/api")

# Điệp: thêm router dashboard / reports vào `protected` ở đây, ví dụ:
# from app.routers import dashboard
# protected.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
