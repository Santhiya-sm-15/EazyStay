from datetime import date 
from typing import List, Optional 
from fastapi import HTTPException 
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session 
from app.crud.room_crud import roomUnlock
from app.models.booking_model import Booking, CancellationHistory, RescheduleHistory, booked_rooms 
from app.models.payment_model import Payment, Refund
from app.models.room_model import Room
from app.core.database import cancellation_policies_collection
from app.utils.redis import isLocked

def getTaxAmount(price:float):
    tax=0
    if price>7500:
        tax=18
    elif price>=1001 and price<=7500:
        tax=5
    return tax/100 * price

#calculate amount for particular booking 
def calculateAmount(checkin:date,checkout:date,rooms:List[int],db:Session,is_tax=False): 
    number_of_days = (checkout - checkin).days
    if number_of_days == 0:
        number_of_days=1

    bk_rooms = db.execute(booked_rooms.select().where(booked_rooms.c.room_id.in_(rooms))).fetchall()

    if not bk_rooms:
        raise HTTPException(status_code=404, detail="No valid rooms found")

    total_price = sum(room.price_at_booking * number_of_days for room in bk_rooms) #room price per day x number of days 
    tax=0
    if is_tax:
        tax = getTaxAmount(total_price) 
    return total_price + tax #total amount to be paid + tax

async def bookRooms(user_id:int,checkin:date,checkout:date,rooms:List[int],db:Session): 
    booked_room = db.query(Booking).filter(Booking.checkin<=checkout,Booking.checkout>=checkin,Booking.status.in_(["Pending","Confirmed","Rescheduled","Ongoing"])).all() 
    
    booked_room_ids = list({r.id for b in booked_room for r in b.rooms})
    
    available_rooms = [room.id for room in db.query(Room).filter(Room.id.notin_(booked_room_ids),Room.status!="Maintenance").all() ]
    if not all(room in available_rooms for room in rooms): 
        raise HTTPException(status_code=403,detail="Some rooms not available") 
    
    selected_rooms = db.query(Room).filter(Room.id.in_(rooms)).all() 
    new_booking = Booking( 
        checkin=checkin, 
        checkout=checkout, 
        user_id=user_id, 
        status = "Pending"
    ) 
    db.add(new_booking) 
    db.commit() 
    db.refresh(new_booking) 
    for room in selected_rooms:
        db.execute(booked_rooms.insert().values(booking_id=new_booking.id,room_id=room.id,price_at_booking=room.price))
    db.commit()
    for id in rooms:
        await roomUnlock(id,db)
    price=calculateAmount(checkin, checkout, rooms, db,is_tax=True)
    response = JSONResponse(content={
        "id": new_booking.id,
        "user_id": user_id,
        "checkin": checkin.isoformat(),
        "checkout": checkout.isoformat(),
        "rooms": rooms,
        "price": price,
        "status": new_booking.status,
        "booked_at": new_booking.booked_at.isoformat(),
        "updated_at": new_booking.updated_at.isoformat()
    })
    return response
    
def getAvailableRooms(checkin:date,checkout:date,number_of_rooms:int,number_of_people:List[int],db:Session,currentPage:Optional[int],itemsPerPage:Optional[int]): 
    booked_room = db.query(Booking).filter(Booking.checkin<=checkout,Booking.checkout>=checkin,Booking.status.in_(["Pending","Confirmed","Rescheduled","Ongoing"])).all() 
    booked_room_ids = list({r.id for b in booked_room for r in b.rooms})
    available_rooms = db.query(Room).filter(Room.id.notin_(booked_room_ids),Room.capacity>=min(number_of_people),Room.status!="Maintenance").all() 
    
    if not available_rooms: 
        raise HTTPException(status_code=404,detail=f"No rooms are available") 
    if len(available_rooms)<number_of_rooms: 
        raise HTTPException(status_code=403,detail=f"Only {len(available_rooms)} rooms are available") 
    rooms_data = [] 
    for room in available_rooms: 
        if isLocked(room.id): continue
        amenities = [a.name for a in room.amenities] 
        rooms_data.append({ 
            "room_id": room.id, 
            "type_name": room.room_type.type_name, 
            "price": room.price, 
            "capacity": room.capacity, 
            "amenities": amenities, 
            "details": room.details, 
            "status": room.status,
            "images":[img.image_url for img in room.room_images]
        }) 
    rooms_data=sorted(rooms_data, key=lambda r: r["room_id"])
    start=0
    end=len(rooms_data)
    if currentPage and itemsPerPage:
        start=(currentPage-1)*itemsPerPage
        end=currentPage*itemsPerPage
    return {
        "total_rooms":len(rooms_data),
        "rooms":rooms_data[start:end]
    }

def rescheduleBooking(user_id:int,booking_id:int,checkin:date,checkout:date,db:Session): 
    booking = db.query(Booking).filter(Booking.id==booking_id,Booking.status=="Confirmed").first() 
    if not booking: 
        raise HTTPException(status_code=404, detail="Booking not found")

    if booking.user_id != user_id: 
        raise HTTPException(status_code=403, detail="You can reschedule only your bookings.")

    booked_rooms = [room.id for room in booking.rooms]

    overlapping_bookings = db.query(Booking).filter(Booking.id != booking_id,Booking.checkin <= checkout,Booking.checkout >= checkin,Booking.status.notin_(["Cancelled"])).all()

    unavailable_rooms = []
    for b in overlapping_bookings:
        unavailable_rooms.extend([r.id for r in b.rooms])

    unavailable_rooms = list(set(unavailable_rooms) & set(booked_rooms))

    if unavailable_rooms:
        return JSONResponse({"unavailable_rooms": unavailable_rooms}, status_code=200)

    diff = calculateAmount(checkin, checkout, booked_rooms, db) - calculateAmount(booking.checkin,booking.checkout,booked_rooms,db)

    response_data = {
        "status": "rescheduled",
        "booking_id": booking_id,
        "checkin": checkin.isoformat(),
        "checkout": checkout.isoformat(),
        "rooms": booked_rooms
    }

    if diff > 0:
        response_data["extra_payment"] = diff
        return JSONResponse(response_data, status_code=200)

    if diff < 0:
        refund_amount = abs(diff) * 0.8
        response_data["refund"] = refund_amount   
        refund=Refund(booking_id=booking_id,amount=refund_amount)
        db.add(refund)    
        db.commit()
        db.refresh(refund)
        db.add(RescheduleHistory(
            booking_id=booking_id,
            old_checkin=booking.checkin,
            old_checkout=booking.checkout,
            new_checkin=checkin,
            new_checkout=checkout,
            refund_id=refund.id
        ))
    db.add(RescheduleHistory(
        booking_id=booking_id,
        old_checkin=booking.checkin,
        old_checkout=booking.checkout,
        new_checkin=checkin,
        new_checkout=checkout
    ))
    booking.checkin = checkin
    booking.checkout = checkout
    booking.status = "Rescheduled"
    db.commit()
    db.refresh(booking)

    return JSONResponse(response_data, status_code=200)

async def getRefundPercentage(days_before:int):
    result = await cancellation_policies_collection.find_one({"days_before":{"$lte":days_before}},sort=[("days_before",-1)])
    return result["percentage"] if result else 0

async def cancelBooking(user_id:int,booking_id:int,rooms:List[int],db:Session): 
    booking = db.query(Booking).filter(Booking.id==booking_id,Booking.status.in_(["Confirmed","Rescheduled"])).first() 
    if not booking: 
        raise HTTPException(status_code=404,detail="Booking not found (Invalid booking ID or Cannot be cancelled)") 
    if booking.user_id!=user_id: 
        raise HTTPException(status_code=403,detail="You can cancel only your bookings.") 
    booked_room_ids=[r.id for r in booking.rooms] 
    if not all(room_id in booked_room_ids for room_id in rooms): 
        raise HTTPException(status_code=403,detail="Enter correct booked rooms id's")
    cancelled_booking={
        "id":booking_id,
        "checkin":booking.checkin,
        "checkout":booking.checkout
    }
    price=calculateAmount(booking.checkin,booking.checkout,rooms,db)
    if len(rooms)==len(booked_room_ids): 
        booking.status="Cancelled" 
        cancelled_booking["status"]="Cancelled"
        cancelled_booking["cancelled_rooms"]=rooms
    else:
        db.execute(booked_rooms.delete().where((booked_rooms.c.booking_id == booking_id) &(booked_rooms.c.room_id.in_(rooms))))
        cancelled_booking["booked_rooms"]=[room.id for room in booking.rooms if room.id not in rooms]
        cancelled_booking["cancelled_rooms"]=rooms
    days_before =(booking.checkin-date.today()).days
    refund_percentage=await getRefundPercentage(days_before) 
    if refund_percentage>0:
        refund_amount=round(price*refund_percentage/100,2)
        cancelled_booking["refund"]=refund_amount
        refund = Refund(booking_id=booking_id,amount=refund_amount)
        db.add(refund)
        db.commit()
        db.refresh(refund)
        db.add(CancellationHistory(
            booking_id=booking_id,
            refund_id=refund.id,
            rooms=db.query(Room).filter(Room.id.in_(rooms)).all()
        ))
    else:
        db.add(CancellationHistory(
            booking_id=booking_id,
            rooms=db.query(Room).filter(Room.id.in_(rooms)).all()
        ))
    db.commit() 
    db.refresh(booking) 
    return cancelled_booking

def markCheckin(booking_id:int,db:Session):
    booking=db.query(Booking).filter(Booking.id==booking_id,Booking.status.in_(["Confirmed","Rescheduled"])).first()
    if not booking:
        raise HTTPException(status_code=404,detail="No booking found. Enter valid booking id")
    if booking.checkin>date.today():
        raise HTTPException(status_code=400,detail="Cannot checkin today")
    booking.status="Ongoing"
    db.commit()
    db.refresh(booking)
    return {"booking_id":booking_id,"status":booking.status}

def markCheckout(booking_id:int,db:Session):
    booking=db.query(Booking).filter(Booking.id==booking_id,Booking.status.in_(["Ongoing"])).first()
    if not booking:
        raise HTTPException(status_code=404,detail="No booking found. Enter valid booking id")
    booking.status="Completed"
    db.commit()
    db.refresh(booking)
    return {"booking_id":booking_id,"status":booking.status}

def getUserBookings(user_id:int,db:Session):
    bookings=db.query(Booking).filter(Booking.user_id==user_id).all()
    if not bookings:
        raise HTTPException(status_code=404,detail="No bookings found")
    return bookings

def getAllBookings(db:Session):
    bookings=db.query(Booking).all()
    if not bookings:
        raise HTTPException(status_code=404,detail="No bookings found")
    return bookings

def getBookings(currentPage:Optional[int],itemsPerPage:Optional[int],bookings:List[Booking],db:Session):
    bookings_list=[]
    for booking in bookings:
        rooms_data=[]
        for room in booking.rooms:
            amenities = [a.name for a in room.amenities] 
            rooms_data.append({ 
                "room_id": room.id, 
                "type_name": room.room_type.type_name, 
                "price": room.price, 
                "capacity": room.capacity, 
                "amenities": amenities, 
                "details": room.details, 
                "status": room.status,
                "images":[img.image_url for img in room.room_images]
            })
        price=sum([b.amount for b in booking.payments])
        if booking.status=="Pending":
            price=calculateAmount(booking.checkin,booking.checkout,[r["room_id"] for r in rooms_data],db,True)
        if booking.status!="Cancelled":
            price-=sum([b.amount for b in booking.refunds])
        bookings_list.append({
            "id": booking.id,
            "user_id": booking.user_id,
            "checkin": booking.checkin,
            "checkout": booking.checkout,
            "price": price,
            "rooms": rooms_data,
            "feedback": booking.feedback,
            "status": booking.status,
            "booked_at": booking.booked_at,
            "updated_at": booking.updated_at
        })
    if len(bookings_list)==0:
        raise HTTPException(status_code=404,detail="No matchings found")
    start=0
    end=len(bookings_list)
    if currentPage and itemsPerPage:
        start=(currentPage-1)*itemsPerPage
        end=currentPage*itemsPerPage
    return {
        "total_bookings":len(bookings_list),
        "bookings":bookings_list[start:end]
    }

def filterBookings(bookings:List[Booking],status:List[str],from_date:date,to_date:date):
    filtered_bookings = []
    for booking in bookings:
        if booking.status not in status:
            continue
        if from_date and booking.checkin.date() < from_date:
            continue
        if to_date and booking.checkout.date() > to_date:
            continue
        filtered_bookings.append({
            "id": booking.id,
            "user_id": booking.user_id,
            "checkin": booking.checkin,
            "checkout": booking.checkout,
            "rooms": [room.id for room in booking.rooms],
            "status": booking.status,
            "booked_at": booking.booked_at,
            "updated_at": booking.updated_at
        })
    if len(filtered_bookings)==0:
        raise HTTPException(status_code=404,detail="No matchings found")
    return filtered_bookings