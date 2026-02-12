from typing import List
from fastapi import APIRouter, BackgroundTasks, Depends, Request, Response
from sqlalchemy.orm import Session
from app.auth.jwt_handler import get_current_user, require_scope
from app.crud.payment_crud import getAllRefunds, makeBookingPayment, makeReschedulePayment
from app.core.dependencies import get_db
from app.schemas.payment_schema import NewPaymentBase, NewPaymentResponse, RefundResponse, ReschedulePaymentBase, ReschedulePaymentResponse

payment_router = APIRouter(prefix="/payments",tags=["Payments"])

@payment_router.post("/new-pay",response_model=NewPaymentResponse,description="Make payment for new bookings")
def make_booking_payment(background_tasks: BackgroundTasks,params:NewPaymentBase,db:Session=Depends(get_db),payload=Depends(get_current_user)):
    booking_id=params.booking_id
    payment_mode=params.payment_mode
    coupon_id=params.coupon_id
    amount=params.amount
    return makeBookingPayment(payload["id"],booking_id,amount,payment_mode,coupon_id,db,background_tasks)

@payment_router.post("/reschedule-pay",response_model=ReschedulePaymentResponse,description="Make payment for rescheduled bookings",dependencies=[Depends(require_scope(["payment:write"]))])
def make_rechedule_payment(params:ReschedulePaymentBase,db:Session=Depends(get_db),payload=Depends(get_current_user)):
    new_checkin=params.new_checkin
    new_checkout=params.new_checkout
    booking_id=params.booking_id
    payment_mode=params.payment_mode
    amount=params.amount
    return makeReschedulePayment(payload["id"],new_checkin,new_checkout,booking_id,amount,payment_mode,db)

@payment_router.get("/refund",response_model=List[RefundResponse],description="Get all refund transactions. Accessible only by admin.",dependencies=[Depends(require_scope(["admin:full"]))])
def get_all_refunds(db:Session=Depends(get_db)):
    return getAllRefunds(db)