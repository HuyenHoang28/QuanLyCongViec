# ERD — Huyền sở hữu

Nguồn sự thật về schema. AI không được bịa bảng/cột ngoài file này. Đổi schema = sửa file này + tạo migration Alembic.

| Bảng | Mục đích |
|---|---|
| `users` | Tài khoản: email, tên hiển thị, `password_hash` |
| `projects` | Dự án |
| `project_members` | Thành viên và vai trò trong dự án |
| `tasks` | Công việc (thuộc dự án, người được giao, deadline, trạng thái, ưu tiên) |
| `comments` | Bình luận theo task |

Có thể thêm sau: `checklist_items`, `notifications`.

## TODO
- [ ] Liệt kê cột, kiểu, khoá ngoại, ràng buộc (mermaid hoặc bảng)
- [ ] Tham khảo `Bao Cao BTL/ERD Diagram` của repo CN-Web cho nghiệp vụ, không copy thiết kế Mongo
