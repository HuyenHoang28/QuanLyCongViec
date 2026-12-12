# Kiến trúc

```
Trình duyệt (React, Vercel)
   pages -> features -> api/ ──HTTPS /api/*──► FastAPI (Render)
                                                 routers -> services -> models
                                                                          │
                                                                    PostgreSQL
```

- Frontend và backend là **hai ứng dụng riêng**, giao tiếp qua REST + JSON.
- Xác thực: đăng nhập trả JWT, frontend lưu và gửi `Authorization: Bearer <token>`.
- Phân quyền do backend quyết định (xem `permissions.md`). Frontend ẩn/hiện nút chỉ để tiện dùng, không phải bảo mật.
- Tài liệu API tự sinh tại `/docs` (Swagger) khi chạy backend.

## Luồng một request
1. Page/feature gọi hàm trong `frontend/src/api/` (qua TanStack Query).
2. Router nhận, validate bằng Pydantic, lấy user từ JWT.
3. Router gọi service: kiểm tra quyền, truy vấn DB, trả dữ liệu.
4. Response qua schema, không lộ trường nhạy cảm.

## Quy ước đặt tên API
`/api/auth/*`, `/api/projects`, `/api/projects/{id}/members`, `/api/projects/{id}/tasks`, `/api/tasks/{id}/comments`, `/api/dashboard/*`, `/api/reports/*`.
