# API — Huyền sở hữu (Điệp thêm phần dashboard/reports)

Bản đầy đủ tự sinh tại `http://localhost:8000/docs`. File này ghi **hợp đồng đã chốt** để Phúc/Điệp làm frontend song song, không phải chờ backend xong.

Quy ước: JSON, lỗi dạng `{"detail": "thông báo tiếng Việt"}`, ngày giờ ISO 8601 (UTC).

| Method | Path | Mô tả | Trạng thái |
|---|---|---|---|
| GET | `/api/health` | kiểm tra sống | đã có |
| POST | `/api/auth/register` | đăng ký | chưa |
| POST | `/api/auth/login` | đăng nhập, trả token | chưa |
| GET | `/api/auth/me` | user hiện tại | chưa |

_Thêm từng endpoint vào đây khi chốt (request, response mẫu)._
