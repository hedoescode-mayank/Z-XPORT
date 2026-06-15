from typing import Optional
from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.security import decode_token
from app.models.user import User, Role


security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    token = credentials.credentials
    payload = decode_token(token)

    if not payload or payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )

    user_id: Optional[str] = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token missing subject",
        )

    result = await db.execute(
        select(User).where(User.id == int(user_id), User.is_active == True)
    )
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
        )

    return user


async def get_current_user_with_role(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Loads user with role relationship eager-loaded."""
    result = await db.execute(
        select(User).where(User.id == current_user.id)
    )
    user = result.scalar_one_or_none()
    return user


def require_roles(*roles: str):
    """Dependency factory that enforces role-based access control."""
    async def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Insufficient permissions. Required roles: {', '.join(roles)}",
            )
        return current_user
    return role_checker


def require_any_role(*roles: str):
    """Require user to have at least one of the listed roles."""
    return require_roles(*roles)


# Common role dependency shortcuts
RequireSuperAdmin = require_roles("super_admin")
RequireAdmin = require_roles("super_admin", "admin")
RequireOperations = require_roles("super_admin", "admin", "operations_manager")
RequireWarehouse = require_roles("super_admin", "admin", "warehouse_manager")
RequireTransport = require_roles("super_admin", "admin", "transport_manager")
RequireFinance = require_roles("super_admin", "admin", "finance_manager")
RequireRegional = require_roles("super_admin", "admin", "regional_manager", "country_admin")
RequireStaff = require_roles(
    "super_admin", "admin", "operations_manager", "warehouse_manager",
    "transport_manager", "finance_manager", "regional_manager",
    "country_admin", "support_agent"
)
