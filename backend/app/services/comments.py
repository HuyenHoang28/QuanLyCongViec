from sqlalchemy.orm import Session

from app.models import Comment, Task, User
from app.schemas.comment import CommentCreate, CommentUpdate


def add_comment(db: Session, task: Task, user: User, data: CommentCreate) -> Comment:
    comment = Comment(task_id=task.id, author_id=user.id, content=data.content)
    db.add(comment)
    db.commit()
    return comment


def edit_comment(db: Session, comment: Comment, data: CommentUpdate) -> Comment:
    comment.content = data.content
    db.commit()
    return comment
