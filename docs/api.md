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

## Dashboard và báo cáo

| Method | Path | Query | Trả về |
|---|---|---|---|
| GET | `/api/dashboard` | `project_id`, `priority`, `preset`, `due_from`, `due_to` | `DashboardOut`. `preset` mặc định `all` |
| GET | `/api/reports` | như trên, thêm `assignee_id` | `{filters, summary, tasks, total}`. `preset` mặc định `week` |
| GET | `/api/reports/export.csv` | như `/api/reports` | file CSV UTF-8 có BOM, phân cách `;` |

- `preset`: `all`, `today`, `week`, `month` (tính theo lịch Việt Nam, UTC+7), lọc theo `due_date`. Không dùng chung với `due_from`/`due_to` (400).
- `project_id` không tham gia: 404. Chỉ tính task thuộc dự án mình là thành viên.

```jsonc
// Kpi
{ "total": 16, "by_status": {"todo": 6, "doing": 5, "done": 5},
  "on_time": 3, "early": 2, "late": 2, "on_time_eligible": 5, "on_time_rate": 0.6,  // null nếu mẫu số 0
  "overdue": 2, "missing_dates": 0, "not_due": 9 }

// TaskRow
{ "id", "project_id", "project_name", "title", "status", "priority",
  "assignee_id", "assignee_name", "created_at", "due_date", "completed_at",
  "outcome": "early|on_time|late|missing_dates|overdue|not_due", "outcome_label": "Quá hạn" }

// DashboardOut
{ "filters": {...}, "kpi": Kpi,
  "by_project": [ {"project_id", "project_name", ...Kpi} ],
  "by_member":  [ {"user_id", "full_name", ...Kpi} ],   // user_id null = chưa giao
  "overdue_tasks": TaskRow[], "today_tasks": TaskRow[], "upcoming_tasks": TaskRow[] }
```

Tải CSV cần gửi kèm token, nên không dùng thẻ `<a href>` trực tiếp: fetch về dạng blob rồi tạo link tải.

## Thông báo

| Method | Path | Trả về |
|---|---|---|
| GET | `/api/notifications?unread_only=false&limit=50` | `{items: Notification[], unread_count}` mới nhất trước |
| POST | `/api/notifications/{id}/read` | `Notification` (không phải của mình: 404) |
| POST | `/api/notifications/read-all` | 204 |

```jsonc
// Notification
{ "id", "type": "task_assigned|task_due_soon|task_overdue", "message": "tiếng Việt, hiển thị luôn",
  "task_id", "project_id", "read_at": "…" | null, "created_at" }
```

- Giao việc cho người khác thì người đó nhận `task_assigned`.
- Nhắc hạn (còn dưới 24 giờ, hoặc quá hạn) được tạo khi gọi GET, mỗi mốc hạn một lần. Frontend gọi lại định kỳ (ví dụ `refetchInterval: 60000`).

## Gợi ý cho Phúc
- Gọi API chỉ qua `frontend/src/api/`. Hàm `apiFetch` đã tự gắn token lấy từ `localStorage.token`.
- Sau khi login/register: lưu `access_token` vào `localStorage.token`, lưu `user` vào state.
- Dữ liệu demo để thử giao diện: chạy `python -m scripts.seed` (xem README), đăng nhập `huyen@demo.vn` / `Demo@1234`.
