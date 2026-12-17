# Triển khai — Mai sở hữu

Kế hoạch (chỉnh khi chốt):

| Thành phần | Nơi chạy | Ghi chú |
|---|---|---|
| PostgreSQL | Neon (hoặc Supabase chỉ làm DB) | bản miễn phí, lấy `DATABASE_URL` |
| Backend | Render (Web Service) | Root `backend`, build `pip install -r requirements.txt`, start `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Frontend | Vercel | Root `frontend`, build `npm run build`, output `dist`, biến `VITE_API_URL` = URL backend |

Biến môi trường backend: `DATABASE_URL` (dạng `postgresql+psycopg://...`), `JWT_SECRET` (bắt buộc đổi, ít nhất 32 ký tự ngẫu nhiên, sinh bằng `openssl rand -hex 32`; để mặc định là ai cũng giả mạo được token), `CORS_ORIGINS` (URL Vercel).

Lưu ý: Render bản miễn phí ngủ đông sau một thời gian, request đầu tiên chậm. Mở trước khi demo.

## TODO
- [ ] Tạo DB, backend, frontend và ghi link vào README
- [ ] Thêm rewrite SPA cho Vercel (`vercel.json`) để tải lại trang con không bị 404
