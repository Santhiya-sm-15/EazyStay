from typing import List, Optional
from fastapi import HTTPException, UploadFile
from sqlalchemy import asc, desc, func, or_
from sqlalchemy.orm import Session
from app.models.room_model import Amenity, Room, RoomAmenity, RoomImage, RoomType
from app.schemas.room_schema import AmenityBase, AmenityUpdate, RoomTypeBase, RoomTypeUpdate
from app.utils.github_storage import github_storage
from app.utils.helpers import upload_image_to_github
from app.utils.redis import isLocked, lockRoom, unlockRoom
from app.utils.websocket_manager import ws_manager

async def roomLock(room_id: int, db: Session):
    if isLocked(room_id):
        raise HTTPException(status_code=400, detail="Room already locked")

    success = lockRoom(room_id)

    if success:
        # Broadcast lock event
        await ws_manager.broadcast({
            "event": "room_locked",
            "room_id": room_id
        })
        return {"success": True}

    raise HTTPException(status_code=409, detail="Could not lock room")

async def roomUnlock(room_id: int, db: Session):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    unlockRoom(room_id)

    # Send unlocked room data
    await ws_manager.broadcast({
        "event": "room_unlocked",
        "room_id": room_id,
        "room": {
            "room_id": room.id,
            "type_name": room.room_type.type_name,
            "price": room.price,
            "capacity": room.capacity,
            "amenities": [a.name for a in room.amenities],
            "details": room.details,
            "status": room.status,
            "images": [img.image_url for img in room.room_images]
        }
    })

    return {"success": True}

async def addRoom(room_type_id:int,price:float,capacity:int,details:str,status:str,amenities:List[int],db:Session): 

    selected_amenities = db.query(Amenity).filter(Amenity.id.in_(amenities)).all() 
    new_room = Room( 
        room_type_id=room_type_id, 
        price=price, 
        status=status, 
        capacity=capacity, 
        details=details, 
        amenities=selected_amenities 
    ) 
    db.add(new_room) 
    db.commit() 
    db.refresh(new_room) 
    return new_room

def updateRoom(room_id: int, room_type_id: int, price: float, status: str, capacity: int, details: str,db: Session):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    if room_type_id: 
        room.room_type_id = room_type_id
    if price: 
        room.price = price
    if status: 
        room.status = status
    if capacity: 
        room.capacity = capacity
    if details:
        room.details = details
    db.commit()
    db.refresh(room)
    return room

async def updateRoomImage(room_id: int,images: List[UploadFile],db: Session):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    for image in images:
        # Upload image to GitHub
        image_url = await upload_image_to_github(image, folder="rooms", filename=image.filename)

        if not image_url:
            raise HTTPException(status_code=500,detail="Image upload failed")
        db.add(RoomImage(room_id=room_id,image_url=image_url))

    db.commit() 

    return {"message": "Images updated successfully"}

def getAllRooms(db:Session):
    rooms=db.query(Room).all()
    if not rooms:
        raise HTTPException(status_code=404,detail="No rooms found")
    rooms_list=[]
    for r in rooms:
        amenities = [a.name for a in r.amenities] 
        rooms_list.append({
            "room_id": r.id, 
            "type_name": r.room_type.type_name, 
            "price": r.price, 
            "capacity": r.capacity, 
            "amenities": amenities, 
            "details": r.details, 
            "status": r.status,
            "images":[img.image_url for img in r.room_images]
        })
    return rooms_list

def filterRooms(currentPage:int,itemsPerPage:int,room_types:List[str],capacity:List[int],min_price:float,max_price:float,status:List[str],searchText:str,sort_by:str,sort_order:str,db:Session):
    query=db.query(Room).join(Room.room_type).filter(Room.price>=min_price,Room.price<=max_price)
    if room_types:
        query=query.filter(RoomType.type_name.in_(room_types))
    if capacity:
        query=query.filter(Room.capacity.in_(capacity))
    if status:
        query=query.filter(Room.status.in_(status))
    if searchText:
        query = query.filter(
        or_(
            Room.details.ilike(f"%{searchText}%"),
            RoomType.type_name.ilike(f"%{searchText}%")
        )
    )
    sort_column = {
        "id":Room.id,
        "price":Room.price,
        "capacity":Room.capacity,
    }
    total_rooms = query.count()
    if sort_order=="asc":
        query=query.order_by(asc(sort_column.get(sort_by)))
    else:
        query=query.order_by(desc(sort_column.get(sort_by)))

    rooms = query.limit(itemsPerPage).offset((currentPage-1)*itemsPerPage).all()
    if total_rooms==0:
        raise HTTPException(status_code=404,detail="No rooms found")
    rooms_list=[]
    for r in rooms:
        amenities = [a.name for a in r.amenities] 
        rooms_list.append({
            "room_id": r.id, 
            "type_name": r.room_type.type_name, 
            "price": r.price, 
            "capacity": r.capacity, 
            "amenities": amenities, 
            "details": r.details, 
            "status": r.status,
            "images":[img.image_url for img in r.room_images]
        })
    return {
        "total_rooms":total_rooms,
        "rooms":rooms_list
    }

def getRoomById(room_id:int,db:Session):
    room=db.query(Room).filter(Room.id==room_id).first()
    if not room:
        raise HTTPException(status_code=404,detail="Room not found")
    return room

def deleteRoom(room_id:int,db:Session):
    room=db.query(Room).filter(Room.id==room_id).first()
    if not room:
        raise HTTPException(status_code=404,detail="Room not found")
    db.delete(room)
    db.commit()
    return {"message":"Room deleted successfully"}

def addRoomType(room_type:RoomTypeBase,db:Session):
    existing_room_type = db.query(RoomType).filter(RoomType.type_name==room_type.type_name).first()
    if existing_room_type:
        raise HTTPException(status_code=403,detail="Room type already created")
    if room_type.description:
        new_room_type=RoomType(
            type_name=room_type.type_name,
            description=room_type.description
        )   
    else:
        new_room_type=RoomType(type_name=room_type.type_name)
    db.add(new_room_type)
    db.commit()
    db.refresh(new_room_type)
    return new_room_type

def getRoomTypeById(room_type_id:int,db:Session):
    room_type=db.query(RoomType).filter(RoomType.id==room_type_id).first()
    if not room_type:
        raise HTTPException(status_code=404,detail="Room Type not found")
    return room_type

def getAllRoomTypes(db:Session):
    room_types=db.query(RoomType).all()
    if not room_types:
        raise HTTPException(status_code=404,detail="No Room Types found")
    return room_types

def updateRoomType(room_type_id:int,room_type_detail:RoomTypeUpdate,db:Session):
    room_type=db.query(RoomType).filter(RoomType.id==room_type_id).first()
    if not room_type:
        raise HTTPException(status_code=404,detail="Room Type not found")
    if room_type_detail.type_name:
        room_type.type_name=room_type_detail.type_name
    if room_type_detail.description:
        room_type.description=room_type_detail.description
    db.commit()
    db.refresh(room_type)
    return room_type

def deleteRoomType(room_type_id:int,db:Session):
    room_type=db.query(RoomType).filter(RoomType.id==room_type_id).first()
    if not room_type:
        raise HTTPException(status_code=404,detail="Room Type not found")
    db.delete(room_type)
    db.commit()
    return {"message":"Room Type deleted successfully"}

def addAmenity(amenity:AmenityBase,db:Session):
    existing_amenity = db.query(Amenity).filter(Amenity.name==amenity.name).first()
    if existing_amenity:
        raise HTTPException(status_code=403,detail="Amenity already created")
    new_amenity=Amenity(
        name=amenity.name,
        description=amenity.description
    )
    db.add(new_amenity)
    db.commit()
    db.refresh(new_amenity)
    return new_amenity

def getAmenityById(amenity_id:int,db:Session):
    amenity=db.query(Amenity).filter(Amenity.id==amenity_id).first()
    if not amenity:
        raise HTTPException(status_code=404,detail="Amenity not found")
    return amenity

def getAllAmenity(db:Session):
    amenities=db.query(Amenity).all()
    if not amenities:
        raise HTTPException(status_code=404,detail="No Amenities found")
    return amenities

def updateAmenity(amenity_id:int,amenity_detail:AmenityUpdate,db:Session):
    amenity=db.query(Amenity).filter(Amenity.id==amenity_id).first()
    if not amenity:
        raise HTTPException(status_code=404,detail="Amenity not found")
    if amenity_detail.name:
        amenity.name=amenity_detail.name
    if amenity_detail.description:
        amenity.description=amenity_detail.description
    db.commit()
    db.refresh(amenity)
    return amenity

def deleteAmenity(amenity_id:int,db:Session):
    amenity=db.query(Amenity).filter(Amenity.id==amenity_id).first()
    if not amenity:
        raise HTTPException(status_code=404,detail="Amenity not found")
    db.delete(amenity)
    db.commit()
    return {"message":"Amenity deleted successfully"}

def addAmenityToRoom(room_id:int,amenity_id:int,db:Session):
    room=db.query(Room).filter(Room.id==room_id).first()
    if not room:
        raise HTTPException(status_code=404,detail="Room not found")
    amenity=db.query(Amenity).filter(Amenity.id==amenity_id).first()
    if not amenity:
        raise HTTPException(status_code=404,detail="Amenity not found")
    room_amenity = db.query(RoomAmenity).filter(RoomAmenity.amenity_id==amenity_id,RoomAmenity.room_id==room_id).first()
    if room_amenity:
        raise HTTPException(status_code=403,detail="Room with this amenity is already added")
    db.add(RoomAmenity(room_id=room_id,amenity_id=amenity_id))
    db.commit()
    return {"message":f"Room {room_id} with Amenity {amenity_id} is added successfully."}

def removeAmenityFromRoom(room_id:int,amenity_id:int,db:Session):
    room=db.query(Room).filter(Room.id==room_id).first()
    if not room:
        raise HTTPException(status_code=404,detail="Room not found")
    amenity=db.query(Amenity).filter(Amenity.id==amenity_id).first()
    if not amenity:
        raise HTTPException(status_code=404,detail="Amenity not found")
    room_amenity = db.query(RoomAmenity).filter(RoomAmenity.amenity_id==amenity_id,RoomAmenity.room_id==room_id).first()
    if not room_amenity:
        raise HTTPException(status_code=403,detail="Room with this amenity is not found")
    db.delete(room_amenity)
    db.commit()
    return {"message":f"Room {room_id} with Amenity {amenity_id} is deleted successfully."}