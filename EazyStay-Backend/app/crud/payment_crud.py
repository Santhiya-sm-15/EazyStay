from datetime import date, datetime
from fastapi import BackgroundTasks, HTTPException, Request, Response
from sqlalchemy.orm import Session
from app.crud.coupon_crud import getApplicableCoupons
from app.models.booking_model import Booking, RescheduleHistory
from app.models.coupon_model import Coupon, CouponUser
from app.models.payment_model import Payment, Refund
from app.models.user_model import Role
from app.utils.notifications import send_booking_confirmation_email

def makeBookingPayment(user_id:int,booking_id:int,amount:float,payment_mode:str,coupon_id:str,db:Session,background_tasks: BackgroundTasks):
    try:
        booking=db.query(Booking).filter(Booking.id==booking_id,Booking.status.in_(["Pending"])).first()
        if not booking:
            raise HTTPException(status_code=404,detail="Booking not found")
        if booking.user_id!=user_id:
            raise HTTPException(status_code=403,detail="You can make payment only for your bookings")
        user_id=booking.user_id
        new_transaction=Payment(
            booking_id=booking_id,
            payment_mode=payment_mode,
            amount=amount,
            status="Success"
        )
        booking.status="Confirmed"
        db.add(new_transaction)
        if coupon_id:
            db.add(CouponUser(coupon_id=coupon_id,user_id=user_id))
        db.commit()
        db.refresh(new_transaction)
        background_tasks.add_task(
            send_booking_confirmation_email,
            booking.user.email,
            booking.user.name,
            booking_id,
            booking.checkin,
            booking.checkout,
            [room.id for room in booking.rooms],
            amount
        )
        return {
            "id":new_transaction.id,
            "booking_id":booking_id,
            "payment_mode":payment_mode,
            "amount":amount,
            "coupon_id":coupon_id,
            "status":"Success",
            "paid_at":new_transaction.paid_at
        }
    except Exception as error:
        db.rollback()
        print("Payment failed:", str(error))
        raise HTTPException(status_code=500, detail=str(error))
    

def makeReschedulePayment(user_id:int,new_checkin:date,new_checkout:date,booking_id:int,amount:float,payment_mode:str,db:Session):
    try:
        booking=db.query(Booking).filter(Booking.id==booking_id,Booking.status.in_(["Confirmed"])).first()
        if not booking:
            raise HTTPException(status_code=404,detail="Booking not found")
        if booking.user_id!=user_id:
            raise HTTPException(status_code=403,detail="You can make payment only for your bookings")
        user_id=booking.user_id
        new_transaction=Payment(
            booking_id=booking_id,
            payment_mode=payment_mode,
            amount=amount,
            status="Success"
        )
        db.add(new_transaction)
        db.commit()
        db.refresh(new_transaction)
        db.add(RescheduleHistory(
            booking_id=booking_id,
            old_checkin=booking.checkin,
            old_checkout=booking.checkout,
            new_checkin=new_checkin,
            new_checkout=new_checkout,
            extra_payment_id=new_transaction.id
        ))
        booking.status="Rescheduled"
        booking.checkin=new_checkin
        booking.checkout=new_checkout
        db.commit()
        
        return {
            "id":new_transaction.id,
            "booking_id":booking_id,
            "new_checkin":new_checkin,
            "new_checkout":new_checkout,
            "payment_mode":payment_mode,
            "amount":amount,
            "status":"Success",
            "paid_at":new_transaction.paid_at
        }
    except Exception as error:
        db.rollback()
        print("Payment failed:", str(error))
        raise HTTPException(status_code=500, detail=str(error))
    
def getAllRefunds(db:Session):
    refunds=db.query(Refund).all()
    if not refunds:
        raise HTTPException(status_code=404,detail="No refunds found")
    return refunds