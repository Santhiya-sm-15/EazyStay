from typing import List
from langchain.tools import tool
from app.stayra.src.database import postgres_engine
from sqlalchemy import bindparam, text
from datetime import date

def get_tax_amount(price:float):
    tax=0
    if price>7500:
        tax=18
    elif price>=1001 and price<=7500:
        tax=5
    return tax/100 * price

#calculate amount for particular booking 
def get_number_of_days(checkin:date,checkout:date): 
    number_of_days = (checkout - checkin).days
    if number_of_days == 0:
        number_of_days=1
    return number_of_days

@tool
def book_rooms(checkin:date,checkout:date,selected_rooms:List[int]):
    """Use this tool to book rooms based on input parameters"""

    with postgres_engine.begin() as connection:
        query = f"""
        INSERT INTO bookings (checkin, checkout, user_id, status) VALUES (:checkin,:checkout,1,'Pending') RETURNING id
        """
        booking_id = connection.execute(
            text(query),
            {
                "checkin":checkin,
                "checkout":checkout
            }
        ).scalar()
        if not booking_id:
            return "Booking Failed. Try again"
        rooms = connection.execute(
            text("SELECT id,price FROM rooms WHERE id IN :rooms").bindparams(bindparam("rooms",expanding=True)),
            {
                "rooms":selected_rooms
            }
        ).fetchall()
        room_query = text("""
            INSERT INTO booked_rooms (booking_id,room_id,price_at_booking)
            VALUES (:booking_id,:room_id,:price)
        """)
        price = 0
        no_of_days = get_number_of_days(checkin,checkout)
        for room in rooms:
            price += room.price * no_of_days
            connection.execute(
                room_query,
                {
                    "booking_id":booking_id,
                    "room_id":room.id,
                    "price":room.price
                }
            )
        total_amount = price + get_tax_amount(price)
        return f"Booking successful with booking id {booking_id} with amount {total_amount}"