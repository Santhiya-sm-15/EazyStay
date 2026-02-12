from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, func, Table
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.booking_model import booked_rooms, cancelled_rooms

class RoomAmenity(Base):
    __tablename__ = "room_amenity"

    room_id = Column(Integer, ForeignKey("rooms.id"), primary_key=True)
    amenity_id = Column(Integer, ForeignKey("amenities.id"), primary_key=True)

class Room(Base):
    __tablename__ = "rooms"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    room_type_id = Column(Integer, ForeignKey("room_types.id"))
    price = Column(Float, nullable=False)
    status = Column(String(100), nullable=False)
    capacity = Column(Integer, nullable=False)
    details = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    room_type = relationship("RoomType", back_populates="rooms")
    amenities = relationship("Amenity", secondary=RoomAmenity.__table__, back_populates="rooms")
    bookings = relationship("Booking", secondary=booked_rooms, back_populates="rooms")
    cancellations = relationship("CancellationHistory", secondary=cancelled_rooms, back_populates="rooms")
    room_images = relationship("RoomImage", back_populates="room", cascade="all, delete-orphan")

class RoomType(Base):
    __tablename__ = "room_types"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    type_name = Column(String(255), nullable=False, unique=True)
    description = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    rooms = relationship("Room", back_populates="room_type")

class RoomImage(Base):
    __tablename__ = "room_images"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    room_id = Column(Integer, ForeignKey("rooms.id"), nullable=False)
    image_url = Column(String(255), nullable=False)

    room = relationship("Room",back_populates="room_images")

class Amenity(Base):
    __tablename__ = "amenities"

    id = Column(Integer, primary_key=True)
    name = Column(String(255), nullable=False, unique=True)
    description = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    rooms = relationship("Room", secondary=RoomAmenity.__table__, back_populates="amenities")
