# Design system — Quân sở hữu

Hệ thống giao diện được chuyển thể từ mẫu thiết kế `QLCV` (tông Indigo hiện đại, hiệu ứng `glass-effect`, thẻ rõ ràng) sang **React 18 + Tailwind CSS v4**.

- **Token màu/font/spacing:** `@theme` trong `frontend/src/index.css` — **không hard-code mã màu** trong component chức năng.
- **Component dùng chung:** `frontend/src/components/ui/` (import từ `../components/ui`).
- **Responsive:** Mobile-first, kiểm tra ở `375px` và `1280px`.

## 1. Bảng màu & Typography (`frontend/src/index.css`)

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--color-primary` | `#4f46e5` | Nút chính, mục sidebar đang chọn, tiêu điểm |
| `--color-primary-hover` | `#4338ca` | Hover nút chính |
| `--color-primary-soft` | `#e0e7ff` | Nền nhấn nhẹ, avatar, badge primary |
| `--color-primary-subtle` | `#eef2ff` | Nền icon empty state, highlight tuần |
| `--color-danger` / `-soft` | `#dc2626` / `#fee2e2` | Lỗi, xóa, ưu tiên Cao, trạng thái Cần làm |
| `--color-warning` / `-soft` | `#d97706` / `#fef3c7` | Cảnh báo, ưu tiên Trung bình, Đang làm |
| `--color-success` / `-soft` | `#16a34a` / `#dcfce7` | Thành công, Hoàn thành |
| `--color-info` / `-soft` | `#2563eb` / `#dbeafe` | Thông tin, ưu tiên Thấp |
| `--color-bg` | `#f4f7fa` | Nền tổng thể của trang |
| `--color-surface` | `#ffffff` | Nền card, modal, input |
| `--color-surface-muted` | `#f9fafb` | Nền phụ, footer modal, nút secondary |
| `--color-border` | `#e5e7eb` | Viền card, input, bảng |
| `--color-ink` | `#1f2937` | Chữ chính |
| `--color-muted` | `#6b7280` | Chữ phụ, mô tả, placeholder |
| `--font-sans` | `'Inter', system-ui, ...` | Font chữ toàn hệ thống |

**Utility classes dùng chung trong `index.css`:**
- `.glass-effect`: nền trắng mờ `backdrop-filter: blur(10px)` cho card/modal/sidebar.
- `.ui-scrollbar`: thanh cuộn mảnh 6px cho danh sách task, cột Kanban, thân modal.

## 2. Danh sách Component (`frontend/src/components/ui/`)

Import gọn qua barrel file:

```jsx
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Select,
  Spinner,
  Textarea,
  Toast,
  ToastProvider,
  useToast,
} from '../components/ui';
```

### `Button`
- **Props:** `variant` (`primary` | `secondary` | `ghost` | `danger`), `size` (`sm` | `md` | `lg`), `loading`, `loadingText`, `fullWidth`, `type` (mặc định `button`), `disabled`.
- **Ví dụ:** `<Button type="submit" loading={isPending} loadingText="Đang lưu...">Lưu thay đổi</Button>`

### `Input`, `Select`, `Textarea`
- **Props chung:** `id`, `label`, `error`, `hint`, `containerClassName`, hỗ trợ `ref` và các props HTML chuẩn (`aria-invalid`, `aria-describedby` tự gán khi có `error`).
- `Input` có thêm `leadingIcon` (ví dụ icon tìm kiếm).
- `Select` nhận `options={[{ value, label }]}` và `placeholder`, hoặc truyền `<option>` qua `children`.

### `Modal`
- **Props:** `open`, `onClose`, `title`, `size` (`sm` | `md` | `lg`), `footer`, `closeOnBackdrop` (mặc định `true`), `children`.
- Tự khóa scroll nền khi mở, nhấn `Escape` hoặc click nền ngoài để đóng, thân modal cuộn mượt bằng `.ui-scrollbar`.

### `Toast`, `ToastProvider`, `useToast`
- Bọc app bằng `<ToastProvider>` để dùng `const { showToast } = useToast();`.
- **Ví dụ:** `showToast('Đã tạo công việc thành công', { variant: 'success', duration: 3500 })`
- `variant`: `info` | `success` | `warning` | `danger`.

### `Spinner`, `EmptyState`, `ErrorState`
Phục vụ 3 trạng thái bắt buộc cho mọi màn hình:
- `<Spinner size="lg" centered label="Đang tải dữ liệu..." />`
- `<EmptyState title="Chưa có công việc" description="Tạo công việc đầu tiên để bắt đầu." action={<Button>Tạo mới</Button>} />`
- `<ErrorState message="Không thể tải danh sách dự án." onRetry={refetch} />`

### `Badge`, `Avatar`, `Card`
- `Badge`: `variant` (`neutral` | `primary` | `success` | `warning` | `danger` | `info`), `size` (`sm` | `md`). Dùng cho trạng thái và mức độ ưu tiên task.
- `Avatar`: `name`, `src`, `size` (`xs` | `sm` | `md` | `lg`). Tự lấy chữ cái đầu khi không có ảnh.
- `Card`: `variant` (`default` | `glass`), `padding` (`none` | `sm` | `md`), `header`, `footer`.

## 3. Trạng thái hoàn thành
- [x] Chốt bảng màu, typography (`frontend/src/index.css`)
- [x] Bộ component dùng chung trong `frontend/src/components/ui/`
- [x] Mô tả từng component và cách dùng cho Phúc/Điệp tái sử dụng

## 4. Ghi chú từ Phúc cho Quân (cần xử lý)

Phát hiện khi làm Kanban, chi tiết task và thành viên. Code mới của Phúc đã dùng `Modal`, `Button`, `Toast` trong `components/ui/`, không dùng `Temp*` nữa.

**Thay `TempModal` / `TempButton`**
- Còn dùng ở `pages/ProjectsPage.jsx`, `features/projects/ProjectFormModal.jsx`, `features/projects/DeleteProjectModal.jsx`. Thay xong thì xoá `features/projects/TempModal.jsx`.
- `ProjectFormModal` còn dùng `AuthField` và một `<textarea>` tự style: nên đổi sang `Input` / `Textarea`.
- `TempModal` hiện dạng bottom sheet trên mobile (`items-end`, bo góc trên). `Modal` luôn ở giữa màn hình; cân nhắc giữ kiểu bottom sheet cho màn nhỏ.

**`Modal`**
- Id tiêu đề cố định `ui-modal-title`: hai modal cùng lúc sẽ trùng id. Nên dùng `useId()`.
- Chưa giữ focus trong modal (Tab đi ra trang phía sau) và chưa trả focus về nút đã mở modal khi đóng.
- Chưa có modal xác nhận chung: Phúc đang dùng `window.confirm` để xoá bình luận. Nếu Quân làm `ConfirmDialog` thì báo Phúc để thay.

**`Select` / `Input`**
- Chưa có prop `size`: trong hàng dày (vai trò thành viên, trạng thái task) Phúc đang ghi đè bằng `className="py-1.5 text-sm"`.

**Thông báo (chuông) và giao diện mobile**
- `ToastProvider` đã được bọc trong `pages/AppLayout.jsx`, nên trong app có thể gọi `useToast()` luôn.
- Link mở thẳng một task: `/projects/{project_id}?task={task_id}`. Tab thành viên: `?tab=members`. Chuông thông báo nên dẫn tới link này.
- `pages/AppLayout.jsx` còn hard-code `bg-white`, `bg-black/40`, `border-muted/20`. Phúc không sửa để tránh đụng việc chỉnh mobile của Quân.
- Kanban trên mobile: các cột cuộn ngang, mỗi cột rộng `85vw`, có snap. Kéo-thả trên cảm ứng: giữ khoảng 200ms rồi kéo.
