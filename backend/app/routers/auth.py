from fastapi import APIRouter, status

from app.core.deps import CurrentUser, DbSession
from app.core.security import create_access_token
from app.schemas.auth import LoginIn, RegisterIn, TokenOut
from app.schemas.common import UserBrief
from app.services import auth as auth_service

router = APIRouter()


def _token_for(user) -> TokenOut:
    return TokenOut(access_token=create_access_token(user.id), user=UserBrief.model_validate(user))


@router.post("/register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def register(data: RegisterIn, db: DbSession) -> TokenOut:
    return _token_for(auth_service.register_user(db, data))


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, db: DbSession) -> TokenOut:
    return _token_for(auth_service.authenticate(db, data))


@router.get("/me", response_model=UserBrief)
def me(user: CurrentUser) -> UserBrief:
    return UserBrief.model_validate(user)
