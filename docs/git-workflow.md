# Quy trình Git

1. `git checkout main && git pull`
2. `git checkout -b feat/<tên>-<việc>` (ví dụ `feat/phuc-task-form`)
3. Commit nhỏ: `feat: ...`, `fix: ...`, `docs: ...`, `refactor: ...`
4. Push và mở PR vào `main`, điền template
5. Một người khác review (CODEOWNERS tự gán), sửa xong mới merge
6. Không push thẳng `main`, không force-push nhánh của người khác

Bật branch protection cho `main` (Mai làm): yêu cầu PR và 1 review.

Xung đột: người mở PR sau tự `git pull origin main` vào nhánh mình và giải quyết.
