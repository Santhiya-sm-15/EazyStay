from sqlalchemy import Boolean, Column, Integer, String, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.coupon_model import CouponUser

class OTP(Base):
    __tablename__ = "otp"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, index=True)
    otp = Column(Integer)
    expires_at = Column(DateTime,nullable=False)

class PasswordResetToken(Base):
    __tablename__ = "password_reset_token"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"),nullable=False)
    token = Column(String(255),unique=True, nullable=False)
    expires_at = Column(DateTime,nullable=False)

class RoleScope(Base):
    __tablename__ = "role_scopes"

    role_id = Column(Integer, ForeignKey("roles.id"), primary_key=True)
    scope_id = Column(Integer, ForeignKey("scopes.id"), primary_key=True)

class Role(Base):
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, autoincrement=True)
    role_name = Column(String(100), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    users = relationship("User", back_populates="role")
    scopes = relationship("Scope", secondary=RoleScope.__table__, back_populates="roles")

class Scope(Base):
    __tablename__ = "scopes"

    id = Column(Integer, primary_key=True, autoincrement=True)
    scope = Column(String(255), nullable=False)
    description = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    roles = relationship("Role", secondary=RoleScope.__table__, back_populates="scopes")

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    email = Column(String(120), unique=True, nullable=False)
    date_of_birth = Column(DateTime(timezone=True))
    mobile_number = Column(String(10), nullable=False)
    password = Column(String(255), nullable=False)
    profile_image = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    role_id = Column(Integer, ForeignKey("roles.id"))
    status = Column(String(50), default="logout")

    role = relationship("Role", back_populates="users")
    refresh_tokens = relationship("RefreshToken", back_populates="user")
    bookings = relationship("Booking", back_populates="user")
    account_deletion_request = relationship("AccountDeletionRequest", back_populates="user")
    coupons = relationship("Coupon", secondary=CouponUser.__table__, back_populates="users")

class AccountDeletionRequest(Base):
    __tablename__ = "account_deletion_requests"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    status = Column(String(255), nullable=False)
    requested_at = Column(DateTime(timezone=True), server_default=func.now())
    replied_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="account_deletion_request")
