from datetime import datetime, timedelta
from app.models.booking_model import Booking
from app.models.token_model import RefreshToken
from app.models.user_model import OTP
from app.core.database import SessionLocal
from app.utils.notifications import send_remainder

db=SessionLocal()

def daily_job():

    now = datetime.utcnow()
    today = now.date()
    tomorrow = today + timedelta(days=1)

    # deletion of expired refresh token
    db.query(RefreshToken).filter(RefreshToken.expires_at < now).delete()

    # deletion of expired otp
    db.query(OTP).filter(OTP.expires_at < now).delete()

    # remainder for checkin
    bookings_tomorrow = db.query(Booking).filter(Booking.checkin == tomorrow).all()

    for booking in bookings_tomorrow:
        send_remainder(to_email=booking.user.email,name=booking.user.name,booking_id=booking.id)

    # mark unvisited bookings
    unvisited = db.query(Booking).filter(Booking.checkout < today,Booking.status == "Confirmed").all()

    for booking in unvisited:
        booking.status = "No-Show"

    # mark completed bookings
    completed = db.query(Booking).filter(Booking.checkout < today,Booking.status == "Ongoing").all()
    
    for booking in completed:
        booking.status = "Completed"

    # deletion of pending bookings
    expiry=now-timedelta(hours=12)
    db.query(Booking).filter(Booking.status=="Pending",Booking.booked_at<expiry).delete()

    db.commit()