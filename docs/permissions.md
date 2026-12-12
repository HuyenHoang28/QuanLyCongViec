# Phân quyền — Huyền sở hữu

Kiểm tra ở backend (dependency + service). Ghi quy tắc ở đây trước khi code.

Vai trò trong dự án (dự kiến): `owner`, `member`. Người chưa đăng nhập chỉ gọi được đăng ký, đăng nhập, health.

| Tài nguyên | Xem | Tạo | Sửa | Xoá |
|---|---|---|---|---|
| Project | thành viên | user đăng nhập (thành owner) | owner | owner |
| Thành viên dự án | thành viên | owner | owner | owner (hoặc tự rời) |
| Task | thành viên dự án | thành viên dự án | thành viên dự án | owner / người tạo |
| Comment | thành viên dự án | thành viên dự án | tác giả | tác giả / owner |

Bảng là gợi ý, Huyền chốt lại.

**Quy tắc test:** mỗi endpoint có ít nhất một test "người ngoài dự án bị từ chối (403/404)".
