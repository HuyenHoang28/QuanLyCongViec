# Dùng AI đúng chuẩn

Mọi người dùng AI phải theo `AGENTS.md`. Công cụ nào tự đọc `AGENTS.md`/`CLAUDE.md` thì không cần làm gì thêm; công cụ khác thì dán nội dung `AGENTS.md` vào đầu phiên.

## Prompt mẫu mở đầu
> Đọc AGENTS.md và docs liên quan. Tôi là <tên>, vai trò <vai trò>. Việc cần làm: <mô tả>. Hãy đề xuất kế hoạch (file nào sẽ sửa) trước, đợi tôi đồng ý rồi mới viết code.

## Quy tắc người dùng
- Tự đọc lại và chạy thử mọi code AI sinh ra trước khi commit.
- AI đề xuất thêm thư viện, đổi cấu trúc, sửa ngoài thư mục của mình: dừng và hỏi nhóm trưởng.
- Không dán secret (`.env`, `JWT_SECRET`, chuỗi kết nối DB) hay dữ liệu cá nhân thật vào prompt.
- Cần thông tin của phần người khác (schema, API, component): đọc `erd.md`, `api.md`, `design-system.md`, không để AI đoán.
- Việc AI làm sai lặp lại: bổ sung quy tắc vào `AGENTS.md` bằng PR.
