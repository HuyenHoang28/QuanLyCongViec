# AGENTS.md — Chuẩn làm việc cho AI agent

File này là nguồn duy nhất cho mọi AI (Claude Code, Copilot, Cursor, ChatGPT...). Đọc hết trước khi sửa code. `CLAUDE.md` chỉ trỏ về đây.

## 1. Dự án

Web quản lý công việc theo dự án (BTL môn Web). Mục tiêu: **web dùng được thật**, triển khai công khai.

- Chức năng: đăng ký/đăng nhập, dự án, thành viên dự án, task (Kanban/lịch/lọc), checklist, bình luận, dashboard + KPI, xuất CSV/PDF, thông báo deadline/giao việc.
- UI hiển thị **tiếng Việt**. Code, tên biến, commit viết **tiếng Anh**.
- Tham khảo nghiệp vụ từ repo cũ `hoangms20/CN-Web` (Express + MongoDB). **Không** copy code hay stack của nó. Xem `docs/legacy-cn-web.md`.

## 2. Stack (không tự ý đổi)

| Lớp | Công nghệ |
|---|---|
| Backend | **Python 3.12, FastAPI**, SQLAlchemy 2.x, Alembic, Pydantic v2 |
| Database | PostgreSQL 16 (local: `docker compose up -d`) |
| Auth | Tự viết: JWT (PyJWT) + hash mật khẩu bằng argon2 (pwdlib) |
| Frontend | **React 18 + Vite** (JavaScript), React Router, TanStack Query, Tailwind CSS v4 |
| Test | Backend: pytest. Frontend: Vitest + Playwright (Mai thêm khi cần) |
| Lint | Backend: ruff. Frontend: ESLint + Prettier (Mai thêm) |
| Deploy | Backend: Render. Frontend: Vercel. Chỉnh trong `docs/deploy.md` |

Thêm thư viện mới (Python hay npm) phải hỏi moi nguoi trước. Thư viện dự kiến cần sau này: `@dnd-kit` (kéo-thả), `recharts` (biểu đồ), `date-fns`, `jspdf` (PDF).

## 3. Phân vai và quyền sửa

AI chỉ được sửa trong **phạm vi của người đang dùng nó**. Cần sửa ngoài phạm vi thì dừng lại, báo người dùng và đề xuất tạo issue.

| Người | Vai trò | Sở hữu |
|---|---|---|
| Huyền | Backend, nhóm trưởng | `backend/` (trừ phần Điệp và `tests/`), `docs/erd.md`, `docs/permissions.md`, `docs/api.md` |
| Phúc | Frontend chức năng | `frontend/src/{api,features/{auth,projects,tasks,comments},pages}/` |
| Điệp | Dữ liệu, dashboard, báo cáo | `backend/app/{routers,services,schemas}/{dashboard,reports}*`, `frontend/src/features/{dashboard,reports}/` |
| Quân | UI/UX | `frontend/src/components/ui/`, `frontend/src/index.css`, `docs/design-system.md` |
| Mai | DevOps, QA, tài liệu | `backend/tests/`, `frontend/e2e/`, `.github/`, `docker-compose.yml`, `docs/{test-plan,deploy}.md`, `README.md` |

`.github/CODEOWNERS` cưỡng chế bảng này khi review PR.

## 4. Cấu trúc thư mục

```
backend/
  app/
    main.py        # tạo app, đăng ký router
    core/          # config, security (JWT, hash), dependencies (get_current_user)
    db/            # engine, session, Base
    models/        # SQLAlchemy models, mỗi bảng một file
    schemas/       # Pydantic: request/response
    routers/       # endpoint, MỎNG: nhận request, gọi service, trả response
    services/      # nghiệp vụ + truy vấn DB
  alembic/         # migration
  tests/
frontend/
  src/
    api/           # LỚP DUY NHẤT gọi backend (fetch)
    features/      # logic + giao diện theo chức năng
    pages/         # ghép feature thành trang, khai báo route
    components/ui/ # component dùng chung, không biết nghiệp vụ
    lib/           # helper
  e2e/             # Playwright
docs/
```

## 5. Quy tắc bắt buộc

**Backend**
- Router chỉ nhận/trả dữ liệu, nghiệp vụ và truy vấn ở `services/`. Không viết SQL thô trong router.
- Mọi endpoint (trừ đăng ký, đăng nhập, health) bắt buộc có `Depends(get_current_user)`.
- **Phân quyền kiểm tra ở backend**, theo bảng trong `docs/permissions.md`: user chỉ truy cập dự án mình là thành viên. Không tin dữ liệu từ client (ví dụ `user_id` trong body).
- Request/response luôn qua Pydantic schema. Không trả model SQLAlchemy hay `password_hash` ra ngoài.
- Đổi DB chỉ bằng migration Alembic (`alembic revision --autogenerate -m "..."`), kiểm tra file sinh ra trước khi commit. Không sửa migration đã merge.
- Route prefix `/api/...`, REST, tên số nhiều (`/api/projects`, `/api/projects/{id}/tasks`). Lỗi trả `HTTPException` với status đúng và `detail` tiếng Việt.
- Thêm/đổi endpoint phải cập nhật `docs/api.md` (hoặc dựa vào `/docs` do FastAPI sinh), vì frontend dựa vào đó.

**Frontend**
- Gọi backend **chỉ** qua `src/api/`. Dữ liệu server dùng TanStack Query, không tự `useEffect + fetch`.
- Màu, font, khoảng cách lấy từ token trong `index.css` (`@theme`). Không hard-code mã màu.
- Dùng component trong `components/ui/`. Cần component mới giống vai trò chung thì nhờ Quân, không tự tạo kiểu riêng.
- Mọi màn hình có đủ 3 trạng thái: loading, empty, error. Giao diện phải dùng được ở 375px.
- Không dùng `dangerouslySetInnerHTML` với dữ liệu người dùng.

**Bảo mật**
- Không commit secret (`.env`, `JWT_SECRET`, chuỗi kết nối DB thật). Chỉ commit `.env.example` với giá trị giả.
- Không dán secret hay dữ liệu cá nhân thật vào prompt gửi AI.
- CORS chỉ cho phép origin của frontend.

**Chung**
- Python: type hints, ruff. Tên: `snake_case` (hàm, file), `PascalCase` (class). JS: `camelCase`, component `PascalCase.jsx`.
- File lưu UTF-8, LF. Không để lỗi mã hóa tiếng Việt.
- Git: không push thẳng `main`. Nhánh `feat/<tên>-<việc>`, `fix/<tên>-<việc>`. Commit nhỏ, dạng `feat: add task checklist`. Một PR một mục đích, có người khác review.

## 6. Cách làm việc với AI

1. Đọc `AGENTS.md` và doc liên quan trước (`erd.md`, `permissions.md`, `api.md`, `design-system.md`).
2. Với việc lớn hơn một file: **nêu kế hoạch trước, đợi người dùng đồng ý** rồi mới sửa.
3. Chỉ sửa đúng việc được giao. Không refactor "tiện tay", không đổi cấu trúc, không thêm thư viện, không tạo file thừa.
4. Không bịa tên bảng/cột/endpoint/component. Thiếu thông tin thì đọc doc hoặc hỏi.
5. Chạy thử trước khi báo xong (`pytest`, `npm run build`, mở trên trình duyệt). Chưa chạy được thì nói rõ là chưa kiểm chứng.
6. Đổi hành vi thì cập nhật doc tương ứng trong cùng PR.

## 7. Lệnh thường dùng

```bash
docker compose up -d                                  # Postgres local
cd backend && pip install -r requirements-dev.txt
cd backend && alembic upgrade head                    # áp migration
cd backend && python -m scripts.seed                  # dữ liệu mẫu (huyen@demo.vn / Demo@1234)
cd backend && uvicorn app.main:app --reload           # http://localhost:8000/docs
cd backend && pytest && ruff check .
cd frontend && npm install && npm run dev             # http://localhost:5173
```

## 8. Definition of Done

- [ ] Chạy được end-to-end, không lỗi console / log
- [ ] Backend: có test pytest cho endpoint mới, gồm cả trường hợp bị từ chối quyền
- [ ] Frontend: có loading/empty/error, tốt trên mobile
- [ ] Doc liên quan đã cập nhật, không lộ secret
- [ ] CI xanh, đã có người review
