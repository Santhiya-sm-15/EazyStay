from datetime import date, datetime
from typing import Literal, Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict


class NewPaymentBase(BaseModel):
    booking_id:int
    payment_mode:Literal["UPI","Credit card","Debit card","Net Banking"]
    amount:float
    coupon_id:Optional[str]=None

class ReschedulePaymentBase(BaseModel):
    new_checkin:date
    new_checkout:date
    booking_id:int
    payment_mode:Literal["UPI","Credit card","Debit card","Net Banking"]
    amount:float

class NewPaymentResponse(NewPaymentBase):
    id:UUID
    status:str
    paid_at:datetime
    model_config = ConfigDict(from_attributes=True)

class ReschedulePaymentResponse(ReschedulePaymentBase):
    id:UUID
    status:str
    paid_at:datetime
    model_config = ConfigDict(from_attributes=True)

class RefundResponse(BaseModel):
    id:UUID
    booking_id:int
    amount:float
    status:str
    refund_at:datetime