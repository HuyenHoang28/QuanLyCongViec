# Phân quyền — Huyền sở hữu

Kiểm tra ở backend, hàm dùng chung nằm ở `backend/app/services/permissions.py`.

## Quy tắc chung
- Mọi endpoint (trừ đăng ký, đăng nhập, `/api/health`) yêu cầu token. Thiếu hoặc sai token: **401**.
- **Người ngoài dự án nhận 404**, không phải 403, để không lộ dự án hay task có tồn tại.
- Là thành viên nhưng thiếu quyền: **403**.
- Quyền lấy từ token và bảng `project_members`, không bao giờ tin `user_id` do client gửi.

## Vai trò trong dự án
`owner` (chủ dự án) và `member` (thành viên). Người tạo dự án tự thành `owner`. Dự án luôn có ít nhất một owner.

| Hành động | Người ngoài | member | owner |
|---|---|---|---|
| Xem dự án, danh sách thành viên, task, bình luận | 404 | ✅ | ✅ |
| Sửa tên/mô tả dự án | 404 | 403 | ✅ |
| Xoá dự án | 404 | 403 | ✅ |
| Thêm thành viên, đổi vai trò | 404 | 403 | ✅ |
| Xoá thành viên khác | 404 | 403 | ✅ |
| Tự rời dự án | 404 | ✅ | ✅ (trừ khi là owner cuối cùng: 400) |
| Tạo, sửa task, đổi trạng thái, đổi người được giao | 404 | ✅ | ✅ |
| Xoá task | 404 | chỉ task mình tạo, còn lại 403 | ✅ |
| Thêm, sửa, xoá mục checklist | 404 | ✅ | ✅ |
| Viết bình luận | 404 | ✅ | ✅ |
| Sửa bình luận | 404 | chỉ của mình, còn lại 403 | chỉ của mình, còn lại 403 |
| Xoá bình luận | 404 | chỉ của mình, còn lại 403 | ✅ |

## Thông báo
Mỗi người chỉ xem và đánh dấu đọc thông báo của chính mình (của người khác: 404). Bị xoá khỏi dự án thì không còn thấy thông báo của dự án đó.

## Ràng buộc nghiệp vụ
- Người được giao task phải là thành viên dự án, nếu không trả 400.
- Không hạ vai trò hay xoá owner cuối cùng: 400.
- Thêm thành viên bằng email, người đó phải có tài khoản (không có: 404), đã là thành viên: 409.

## Test
Mỗi endpoint có test "người ngoài bị từ chối". Xem `backend/tests/test_projects.py`, `test_tasks.py`, `test_comments.py`.
