import uuid
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, func
from sqlalchemy.orm import relationship
from app.core.database import Base

class Payment(Base):
    __tablename__ = "payments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    payment_mode = Column(String(255), nullable=False)
    booking_id = Column(Integer, ForeignKey("bookings.id"))
    amount = Column(Float, nullable=False)
    status = Column(String(255), nullable=False)
    paid_at = Column(DateTime(timezone=True), server_default=func.now())

    booking = relationship("Booking", back_populates="payments")
    reschedule = relationship("RescheduleHistory",back_populates="extra_payment")

class Refund(Base):
    __tablename__ = "refunds"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    booking_id = Column(Integer, ForeignKey("bookings.id"))
    amount = Column(Float, nullable=False)
    status = Column(String(255), default="Pending")
    refund_at = Column(DateTime(timezone=True), server_default=func.now())

    booking = relationship("Booking", back_populates="refunds")
    reschedule = relationship("RescheduleHistory",back_populates="refund")
    cancellation = relationship("CancellationHistory",back_populates="refund")