import sys, os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal
from app.models.room_model import Amenity, Room, RoomType
from app.models.booking_model import Booking
from app.models.payment_model import Payment
from app.models.user_model import User
from app.models.backup_restore_model import BackupRestore
from app.models.feedback_model import Feedback
from app.models.token_model import RefreshToken

db = SessionLocal()

room_types = [
    RoomType(type_name="Single Room", description="A comfortable room designed for one guest, equipped with essential amenities."),
    RoomType(type_name="Double Room", description="A cozy room suitable for two guests, offering comfort and privacy."),
    RoomType(type_name="Deluxe Room", description="A spacious, well-furnished room with premium facilities for a relaxing stay."),
    RoomType(type_name="Suite", description="An elegant room with a separate living area, ideal for families or extended stays."),
    RoomType(type_name="Dormitory", description="A shared room with multiple beds, perfect for budget travelers or groups.")
]

rooms = [
    {"room_type_id":1, "price":1200.0, "status":"Available", "capacity":1, "details":"Ground floor single room facing the garden, perfect for solo travelers.","amenities":[1,3]},
    {"room_type_id":1, "price":1300.0, "status":"Available", "capacity":1, "details":"Compact single room with courtyard view and quiet surroundings.","amenities":[1,3,4]},
    {"room_type_id":1, "price":1350.0, "status":"Available", "capacity":1, "details":"Cozy single room on first floor with partial city view.","amenities":[1,2,5]},
    {"room_type_id":1, "price":1400.0, "status":"Available", "capacity":1, "details":"Bright single room overlooking the parking area with natural light.","amenities":[1,2,7,8]},
    {"room_type_id":1, "price":1450.0, "status":"Available", "capacity":1, "details":"Corner single room with small balcony and evening breeze view.","amenities":[1,2,3,7,6]},

    {"room_type_id":2, "price":2000.0, "status":"Available", "capacity":2, "details":"Double room with private balcony and garden-side seating area.","amenities":[1,3]},
    {"room_type_id":2, "price":2100.0, "status":"Available", "capacity":2, "details":"Upper-floor double room offering partial pool view and quiet ambience.","amenities":[1,3,4]},
    {"room_type_id":2, "price":2150.0, "status":"Available", "capacity":2, "details":"Modern double room with city-facing windows and warm lighting.","amenities":[1,2,5]},
    {"room_type_id":2, "price":2200.0, "status":"Available", "capacity":2, "details":"Balcony room with open courtyard view and wooden flooring.","amenities":[1,2,7,8]},
    {"room_type_id":2, "price":2250.0, "status":"Available", "capacity":2, "details":"Spacious double room with quiet lane view and soft interior tones.","amenities":[1,2,3,7,6]},

    {"room_type_id":3, "price":3000.0, "status":"Available", "capacity":3, "details":"Deluxe triple room with city skyline view and ample sunlight.","amenities":[1,3]},
    {"room_type_id":3, "price":3100.0, "status":"Available", "capacity":3, "details":"Triple room with balcony overlooking garden and quiet surroundings.","amenities":[1,3,4]},
    {"room_type_id":3, "price":3200.0, "status":"Available", "capacity":3, "details":"Deluxe room with poolside view and comfortable seating area.","amenities":[1,2,5]},
    {"room_type_id":3, "price":3300.0, "status":"Available", "capacity":3, "details":"Corner deluxe room offering evening sunset view from window.","amenities":[1,2,7,8]},
    {"room_type_id":3, "price":3400.0, "status":"Available", "capacity":3, "details":"Family-friendly deluxe room with balcony facing landscaped lawn.","amenities":[1,2,3,7,6]},

    {"room_type_id":4, "price":4500.0, "status":"Available", "capacity":4, "details":"Family suite with living space and scenic hill view.","amenities":[1,3]},
    {"room_type_id":4, "price":4600.0, "status":"Available", "capacity":4, "details":"Spacious suite with balcony overlooking the pool area.","amenities":[1,3,4]},
    {"room_type_id":4, "price":4400.0, "status":"Available", "capacity":4, "details":"Deluxe suite offering city skyline view and large windows.","amenities":[1,2,5]},
    {"room_type_id":4, "price":4800.0, "status":"Available", "capacity":4, "details":"Luxury suite with open balcony and garden view.","amenities":[1,2,7,8]},
    {"room_type_id":4, "price":4900.0, "status":"Available", "capacity":4, "details":"Premium suite on top floor with panoramic sunset view.","amenities":[1,2,3,7,6]},

    {"room_type_id":5, "price":5000.0, "status":"Available", "capacity":6, "details":"Dormitory-style room facing the courtyard, ideal for groups.","amenities":[1,3]},
    {"room_type_id":5, "price":5500.0, "status":"Available", "capacity":6, "details":"Group room with poolside view and modern decor.","amenities":[1,3,4]},
    {"room_type_id":5, "price":5200.0, "status":"Available", "capacity":6, "details":"Dormitory room with open terrace view and ample ventilation.","amenities":[1,2,5]},
    {"room_type_id":5, "price":5300.0, "status":"Available", "capacity":6, "details":"Spacious shared room with balcony and green landscape view.","amenities":[1,2,7,8]},
    {"room_type_id":5, "price":5700.0, "status":"Available", "capacity":6, "details":"Luxury dorm with glass windows facing city lights and lounge access.","amenities":[1,2,3,7,5,8]}
]

amenities = [
    Amenity(name="Wi-Fi", description="Free high-speed internet access."),
    Amenity(name="Air Conditioning", description="Temperature-controlled comfort."),
    Amenity(name="Television", description="Flat-screen TV with cable channels."),
    Amenity(name="Study Desk", description="Ideal for business travelers."),
    Amenity(name="Bluetooth Speaker", description="Enhanced audio experience"),
    Amenity(name="Laundry", description="On-demand laundry services."),
    Amenity(name="Mini Fridge", description="Complimentary mini refrigerator."),
    Amenity(name="Closet with Safe", description="Electric kettle with complimentary tea & coffee"),
]

for rt in room_types:
    existing = db.query(RoomType).filter(RoomType.type_name == rt.type_name).first()
    if not existing:
        db.add(rt)
db.commit()

for am in amenities:
    existing = db.query(Amenity).filter(Amenity.name==am.name).first()
    if not existing:
        db.add(am)
db.commit()

for room in rooms:
    amenities_list=db.query(Amenity).filter(Amenity.id.in_(room["amenities"])).all()
    new_room=Room(
        room_type_id=room["room_type_id"],
        price=room["price"],
        status=room["status"],
        capacity=room["capacity"],
        details=room["details"],
        amenities=amenities_list
    )
    db.add(new_room)

db.commit()
db.close()
print("Seeding completed successfully!")