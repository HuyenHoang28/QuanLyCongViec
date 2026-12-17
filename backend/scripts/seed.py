"""Dữ liệu mẫu cho demo. Chạy từ thư mục backend:  python -m scripts.seed

An toàn khi chạy lại: nếu đã có user demo thì bỏ qua.
Mật khẩu mọi tài khoản demo: Demo@1234
"""

import sys
from datetime import timedelta

from sqlalchemy import select

from app.core.security import hash_password
from app.core.time import utcnow
from app.db.session import SessionLocal
from app.models import ChecklistItem, Comment, Project, ProjectMember, Task, User
from app.models.enums import ProjectRole, TaskPriority, TaskStatus

PASSWORD = "Demo@1234"
USERS = [
    ("huyen@demo.vn", "Hoàng Huyền"),
    ("phuc@demo.vn", "Phúc"),
    ("diep@demo.vn", "Điệp"),
    ("quan@demo.vn", "Quân"),
    ("mai@demo.vn", "Mai"),
]


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")  # console Windows mặc định không in được tiếng Việt
    now = utcnow()
    with SessionLocal() as db:
        if db.scalar(select(User).where(User.email == USERS[0][0])):
            print("Đã có dữ liệu demo, bỏ qua.")
            return

        pw = hash_password(PASSWORD)
        users = [User(email=e, full_name=n, password_hash=pw) for e, n in USERS]
        db.add_all(users)
        db.flush()
        huyen, phuc, diep, quan, mai = users

        web = Project(name="BTL môn Web", description="Web quản lý công việc", created_by=huyen.id)
        web.members = [
            ProjectMember(user_id=huyen.id, role=ProjectRole.owner.value),
            *[ProjectMember(user_id=u.id, role=ProjectRole.member.value) for u in (phuc, diep, quan, mai)],
        ]
        side = Project(name="Dự án cá nhân", description="Việc riêng của Huyền", created_by=huyen.id)
        side.members = [ProjectMember(user_id=huyen.id, role=ProjectRole.owner.value)]
        db.add_all([web, side])
        db.flush()

        def task(project, title, status, priority, assignee, due_days, done_days=None, desc=None):
            t = Task(
                project_id=project.id,
                title=title,
                description=desc,
                status=status,
                priority=priority,
                assignee_id=assignee.id if assignee else None,
                created_by=huyen.id,
                due_date=now + timedelta(days=due_days) if due_days is not None else None,
                created_at=now - timedelta(days=14),
                completed_at=now + timedelta(days=done_days) if done_days is not None else None,
            )
            db.add(t)
            return t

        S, P = TaskStatus, TaskPriority
        tasks = [
            # Đã xong: một số đúng hạn, một số trễ hạn (để dashboard có số liệu)
            task(web, "Thiết kế ERD", S.done, P.high, huyen, -10, done_days=-12),
            task(web, "Dựng khung FastAPI", S.done, P.high, huyen, -8, done_days=-9),
            task(web, "Chọn bảng màu và typography", S.done, P.medium, quan, -7, done_days=-5),
            task(web, "Viết CI", S.done, P.low, mai, -6, done_days=-6),
            task(web, "Form đăng nhập", S.done, P.medium, phuc, -5, done_days=-2),
            # Đang làm
            task(web, "API task và bình luận", S.doing, P.high, huyen, 2),
            task(web, "Bảng Kanban kéo-thả", S.doing, P.high, phuc, 3),
            task(web, "Dashboard KPI", S.doing, P.medium, diep, 4),
            task(web, "Responsive mobile", S.doing, P.medium, quan, 5),
            # Chưa làm
            task(web, "Xuất báo cáo CSV/PDF", S.todo, P.medium, diep, 7),
            task(web, "Triển khai Render và Vercel", S.todo, P.high, mai, 9),
            task(web, "Viết test plan", S.todo, P.low, mai, 6),
            task(web, "Quay video demo", S.todo, P.low, None, 12),
            # Quá hạn
            task(web, "Hoàn thiện README", S.todo, P.medium, mai, -1, desc="Sửa lỗi mã hóa tiếng Việt"),
            task(web, "Nộp đề cương", S.doing, P.high, phuc, -3),
            task(side, "Mua sách", S.todo, P.low, huyen, 5),
        ]
        db.flush()

        api = tasks[5]
        db.add_all(
            [
                ChecklistItem(task_id=api.id, content="Auth", is_done=True, position=0),
                ChecklistItem(task_id=api.id, content="Dự án và thành viên", is_done=True, position=1),
                ChecklistItem(task_id=api.id, content="Task", is_done=True, position=2),
                ChecklistItem(task_id=api.id, content="Bình luận", is_done=False, position=3),
                Comment(task_id=api.id, author_id=huyen.id, content="Auth xong rồi, mọi người nối thử nhé."),
                Comment(task_id=api.id, author_id=phuc.id, content="Ok, mình đang nối form đăng nhập."),
                Comment(task_id=tasks[7].id, author_id=diep.id, content="Cần thêm cột completed_at, đã có chưa?"),
            ]
        )
        db.commit()
        print(f"Đã tạo {len(users)} user, 2 dự án, {len(tasks)} task. Mật khẩu: {PASSWORD}")


if __name__ == "__main__":
    main()
