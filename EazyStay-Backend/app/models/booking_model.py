from sqlalchemy import ARRAY, Column, Date, DateTime, Float, ForeignKey, Integer, String, Table, func
from sqlalchemy.orm import relationship
from app.core.database import Base
from sqlalchemy.dialects.postgresql import UUID

booked_rooms = Table(
    "booked_rooms",
    Base.metadata,
    Column("booking_id", Integer, ForeignKey("bookings.id", ondelete="CASCADE"), primary_key=True),
    Column("room_id", Integer, ForeignKey("rooms.id", ondelete="CASCADE"), primary_key=True),
    Column("price_at_booking", Float, nullable=False)
)

cancelled_rooms = Table(
    "cancelled_rooms",
    Base.metadata,
    Column("cancellation_id", Integer, ForeignKey("cancellation_history.id", ondelete="CASCADE"), primary_key=True),
    Column("room_id", Integer, ForeignKey("rooms.id", ondelete="CASCADE"), primary_key=True),
)

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    checkin = Column(Date, nullable=False)
    checkout = Column(Date, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"))
    status = Column(String(255), nullable=False)
    booked_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    rooms = relationship("Room", secondary=booked_rooms, back_populates="bookings")
    payments = relationship("Payment", back_populates="booking")
    user = relationship("User", back_populates="bookings")
    feedback = relationship("Feedback", back_populates="booking",uselist=False)
    refunds = relationship("Refund", back_populates="booking")
    reschedule = relationship("RescheduleHistory",back_populates="booking",uselist=False)
    cancellation = relationship("CancellationHistory",back_populates="booking",uselist=False)

class RescheduleHistory(Base):
    __tablename__ = "reschedule_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    booking_id = Column(Integer, ForeignKey("bookings.id"), nullable=False)
    old_checkin = Column(Date, nullable=False)
    old_checkout = Column(Date, nullable=False)
    new_checkin = Column(Date, nullable=False)
    new_checkout = Column(Date, nullable=False)
    rescheduled_at = Column(DateTime(timezone=True), server_default=func.now())
    extra_payment_id = Column(UUID(as_uuid=True),ForeignKey("payments.id"), nullable=True)
    refund_id = Column(UUID(as_uuid=True),ForeignKey("refunds.id"), nullable=True)

    booking = relationship("Booking",back_populates="reschedule")
    extra_payment = relationship("Payment",back_populates="reschedule")
    refund = relationship("Refund",back_populates="reschedule")

class CancellationHistory(Base):
    __tablename__ = "cancellation_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    booking_id = Column(Integer, ForeignKey("bookings.id"), nullable=False)
    refund_id = Column(UUID(as_uuid=True),ForeignKey("refunds.id"), nullable=True)
    cancelled_at = Column(DateTime(timezone=True), server_default=func.now())

    booking = relationship("Booking",back_populates="cancellation")
    refund = relationship("Refund", back_populates="cancellation")
    rooms = relationship("Room", secondary=cancelled_rooms, back_populates="cancellations")