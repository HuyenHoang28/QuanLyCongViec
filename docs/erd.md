# ERD — Huyền sở hữu

Nguồn sự thật về schema. AI không được bịa bảng/cột ngoài file này. Đổi schema = sửa file này + tạo migration Alembic. Model nằm ở `backend/app/models/`.

```mermaid
erDiagram
    users ||--o{ project_members : "tham gia"
    projects ||--o{ project_members : "có"
    projects ||--o{ tasks : "chứa"
    users ||--o{ tasks : "được giao (assignee)"
    users ||--o{ tasks : "tạo (created_by)"
    tasks ||--o{ comments : "có"
    tasks ||--o{ checklist_items : "có"
    users ||--o{ comments : "viết"
    users ||--o{ notifications : "nhận"
    tasks ||--o{ notifications : "sinh ra"
    users ||--o{ projects : "tạo (created_by)"
```

## Bảng

**users**
| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | int PK | |
| email | varchar(255) | unique, luôn lưu chữ thường |
| full_name | varchar(100) | |
| password_hash | varchar(255) | argon2, không bao giờ trả ra API |
| created_at | timestamptz | |

**projects**
| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | int PK | |
| name | varchar(150) | |
| description | text null | |
| created_by | int FK users | |
| created_at | timestamptz | |

**project_members** (khoá chính kép `project_id` + `user_id`)
| Cột | Kiểu | Ghi chú |
|---|---|---|
| project_id | int FK projects | ON DELETE CASCADE |
| user_id | int FK users | ON DELETE CASCADE |
| role | varchar(20) | `owner` hoặc `member` |
| joined_at | timestamptz | |

**tasks**
| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | int PK | |
| project_id | int FK projects | ON DELETE CASCADE, có index |
| title | varchar(200) | |
| description | text null | |
| status | varchar(20) | `todo` / `doing` / `done`, có index |
| priority | varchar(20) | `low` / `medium` / `high` |
| due_date | timestamptz null | hạn chót |
| assignee_id | int FK users null | ON DELETE SET NULL. Phải là thành viên dự án (kiểm tra ở backend) |
| created_by | int FK users | |
| created_at | timestamptz | |
| updated_at | timestamptz | tự cập nhật khi sửa |
| completed_at | timestamptz null | **backend tự set** khi status chuyển sang `done`, xoá khi chuyển đi chỗ khác |

KPI cho dashboard (Điệp):
- Hoàn thành: `status = 'done'`
- Đúng hạn: `completed_at <= due_date`
- Trễ hạn đã xong: `completed_at > due_date`
- Quá hạn: `status != 'done' AND due_date < now()`

**checklist_items**: `id`, `task_id` (FK CASCADE), `content` varchar(300), `is_done` bool, `position` int.

**comments**: `id`, `task_id` (FK CASCADE), `author_id` (FK users), `content` text, `created_at`, `updated_at`.

**notifications**
| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | int PK | |
| user_id | int FK users | người nhận, ON DELETE CASCADE |
| task_id | int FK tasks | ON DELETE CASCADE |
| type | varchar(30) | `task_assigned` / `task_due_soon` / `task_overdue` |
| message | varchar(400) | |
| due_date | timestamptz null | mốc hạn đã nhắc; unique cùng (user_id, task_id, type) |
| read_at | timestamptz null | null = chưa đọc |
| created_at | timestamptz | |

## Quy ước
- Giờ lưu UTC (`timestamptz`). Frontend tự đổi sang giờ Việt Nam khi hiển thị.
- Xoá dự án thì xoá luôn thành viên, task, bình luận, checklist.
- Xoá thành viên khỏi dự án thì task đang giao cho họ chuyển về "chưa giao".
