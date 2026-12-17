# API — Huyền sở hữu (Điệp thêm phần dashboard/reports)

Bản tương tác đầy đủ tại `http://localhost:8000/docs` (Swagger, có nút Authorize). File này là **hợp đồng** cho frontend.

## Quy ước
- JSON, tiền tố `/api`. Ngày giờ ISO 8601, lưu UTC (ví dụ `2030-01-31T00:00:00Z`).
- Đăng nhập xong gửi kèm mọi request: `Authorization: Bearer <access_token>`.
- Lỗi: `{"detail": "thông báo tiếng Việt"}`. Lỗi validate (422) thì `detail` là danh sách lỗi theo trường.
- Mã lỗi: 401 chưa đăng nhập, 403 thiếu quyền, 404 không có hoặc không thuộc dự án, 409 trùng, 400 vi phạm nghiệp vụ, 422 dữ liệu sai.
- Quy tắc phân quyền: xem `permissions.md`.

## Mẫu dữ liệu

```jsonc
// UserBrief
{ "id": 1, "full_name": "Hoàng Huyền", "email": "huyen@demo.vn" }

// Project
{ "id": 1, "name": "BTL môn Web", "description": "…", "created_at": "…", "my_role": "owner" }

// Member
{ "user": UserBrief, "role": "owner" | "member", "joined_at": "…" }

// Task
{ "id": 1, "project_id": 1, "title": "…", "description": null,
  "status": "todo" | "doing" | "done", "priority": "low" | "medium" | "high",
  "due_date": "…" | null, "assignee": UserBrief | null, "created_by": 1,
  "created_at": "…", "updated_at": "…", "completed_at": "…" | null }

// TaskDetail = Task + "checklist": [ { "id", "content", "is_done", "position" } ]

// Comment
{ "id": 1, "task_id": 1, "content": "…", "author": UserBrief, "created_at": "…", "updated_at": "…" }
```

## Xác thực

| Method | Path | Body | Trả về |
|---|---|---|---|
| POST | `/api/auth/register` | `{email, full_name, password}` (mật khẩu ≥ 8 ký tự) | 201 `{access_token, token_type, user}`. Email trùng: 409 |
| POST | `/api/auth/login` | `{email, password}` | 200 `{access_token, token_type, user}`. Sai: 401 |
| GET | `/api/auth/me` | | `UserBrief` |

Token sống 24 giờ. Hết hạn thì 401, frontend chuyển về trang đăng nhập.

## Dự án và thành viên

| Method | Path | Body | Trả về |
|---|---|---|---|
| GET | `/api/projects` | | `Project[]` (chỉ dự án mình tham gia) |
| POST | `/api/projects` | `{name, description?}` | 201 `Project` |
| GET | `/api/projects/{id}` | | `Project` |
| PATCH | `/api/projects/{id}` | `{name?, description?}` | `Project` (owner) |
| DELETE | `/api/projects/{id}` | | 204 (owner) |
| GET | `/api/projects/{id}/members` | | `Member[]` |
| POST | `/api/projects/{id}/members` | `{email, role?}` (mặc định `member`) | 201 `Member` (owner) |
| PATCH | `/api/projects/{id}/members/{user_id}` | `{role}` | `Member` (owner) |
| DELETE | `/api/projects/{id}/members/{user_id}` | | 204 (owner, hoặc tự rời) |

## Công việc

| Method | Path | Body / Query | Trả về |
|---|---|---|---|
| GET | `/api/projects/{id}/tasks` | query: `status`, `assignee_id`, `due_from`, `due_to`, `q` (tìm trong tiêu đề) | `Task[]`, mới nhất trước |
| POST | `/api/projects/{id}/tasks` | `{title, description?, status?, priority?, due_date?, assignee_id?}` | 201 `Task` |
| GET | `/api/tasks/{id}` | | `TaskDetail` |
| PATCH | `/api/tasks/{id}` | bất kỳ trường nào ở trên | `TaskDetail` |
| DELETE | `/api/tasks/{id}` | | 204 (owner hoặc người tạo) |

- **Kanban kéo-thả:** `PATCH /api/tasks/{id}` với `{"status": "doing"}`. Backend tự set/xoá `completed_at`.
- `PATCH` chỉ đổi trường được gửi. Gửi `null` cho `assignee_id` hoặc `due_date` để xoá giá trị. `title`, `status`, `priority` không được null.

## Checklist

| Method | Path | Body | Trả về |
|---|---|---|---|
| POST | `/api/tasks/{id}/checklist` | `{content}` | 201 `{id, content, is_done, position}` |
| PATCH | `/api/checklist/{item_id}` | `{content?, is_done?}` | item |
| DELETE | `/api/checklist/{item_id}` | | 204 |

Danh sách checklist nằm trong `TaskDetail.checklist`.

## Bình luận

| Method | Path | Body | Trả về |
|---|---|---|---|
| GET | `/api/tasks/{id}/comments` | | `Comment[]`, cũ nhất trước |
| POST | `/api/tasks/{id}/comments` | `{content}` | 201 `Comment` |
| PATCH | `/api/comments/{id}` | `{content}` | `Comment` (chỉ tác giả) |
| DELETE | `/api/comments/{id}` | | 204 (tác giả hoặc owner) |

## Dashboard / báo cáo (Điệp)
_Chưa có._ Điệp thêm router vào `backend/app/main.py` (đã có chỗ ghi chú sẵn) và ghi endpoint vào đây.

## Gợi ý cho Phúc
- Gọi API chỉ qua `frontend/src/api/`. Hàm `apiFetch` đã tự gắn token lấy từ `localStorage.token`.
- Sau khi login/register: lưu `access_token` vào `localStorage.token`, lưu `user` vào state.
- Dữ liệu demo để thử giao diện: chạy `python -m scripts.seed` (xem README), đăng nhập `huyen@demo.vn` / `Demo@1234`.
