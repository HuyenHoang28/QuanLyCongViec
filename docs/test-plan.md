# Test plan — Mai sở hữu

Backend: `backend/tests/` (pytest). Giao diện: `frontend/e2e/` (Playwright) + checklist thủ công.

| Nhóm | Case chính | Trạng thái |
|---|---|---|
| Đăng nhập | đăng ký, đăng nhập, token hết hạn/sai, email trùng | chưa |
| Phân quyền | user ngoài dự án bị từ chối ở mọi endpoint; member không xoá được dự án | chưa |
| CRUD | dự án, task, comment | chưa |
| Kanban | kéo-thả đổi trạng thái, lưu sau khi tải lại | chưa |
| Báo cáo | số liệu dashboard khớp dữ liệu, export CSV/PDF đúng tiếng Việt | chưa |
| Edge case | tiêu đề rỗng, quá dài, ký tự đặc biệt, mất mạng | chưa |

## Thiết bị
Desktop (Chrome) và mobile (~375px).
