# QuanLyCongViec

Web quản lý công việc theo dự án — bài tập lớn môn Web.

**Stack:** FastAPI + PostgreSQL (backend) · React + Vite + Tailwind (frontend).

## Chạy local

Yêu cầu: Python 3.12, Node.js 20, Docker.

```bash
# 1. Database
docker compose up -d

# 2. Backend (http://localhost:8000/docs)
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env                                # Windows: copy .env.example .env
alembic upgrade head
python -m scripts.seed                              # dữ liệu mẫu, tuỳ chọn
uvicorn app.main:app --reload

# 3. Frontend (http://localhost:5173) — mở terminal khác
cd frontend
npm install
npm run dev
```

Sau khi seed, đăng nhập thử bằng `huyen@demo.vn` / `Demo@1234` (cũng có `phuc@`, `diep@`, `quan@`, `mai@demo.vn`, cùng mật khẩu).

## Tài liệu

- [AGENTS.md](AGENTS.md): chuẩn làm việc, kể cả khi dùng AI
- [docs/architecture.md](docs/architecture.md), [docs/erd.md](docs/erd.md), [docs/permissions.md](docs/permissions.md), [docs/api.md](docs/api.md)
- [docs/git-workflow.md](docs/git-workflow.md), [docs/ai-workflow.md](docs/ai-workflow.md)
- [docs/design-system.md](docs/design-system.md), [docs/test-plan.md](docs/test-plan.md), [docs/deploy.md](docs/deploy.md)

## Nhóm

| Thành viên | Vai trò |
|---|---|
| Huyền | Backend, nhóm trưởng |
| Phúc | Frontend chức năng |
| Điệp | Dữ liệu, dashboard, báo cáo |
| Quân | UI/UX |
| Mai | DevOps, QA, tài liệu |

## Triển khai

Xem [docs/deploy.md](docs/deploy.md). Link demo: _cập nhật sau khi deploy_.
