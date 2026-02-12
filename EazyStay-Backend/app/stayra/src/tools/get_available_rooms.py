from langchain.tools import tool
from app.stayra.src.database import postgres_engine
from sqlalchemy import text
from datetime import date
from app.stayra.src.embeddings import embed_text

@tool
def get_available_rooms(checkin:date,checkout:date,query_text:str,capacity:int=1,count:int=5):
    """Use this tool to check availability between checkin and checkout dates"""

    with postgres_engine.connect() as connection:
        query_embedding = embed_text(query_text)
        embedding_str = "[" + ",".join(map(str, query_embedding)) + "]"
        query = """
            SELECT r.id, rt.type_name, r.details, r.price, r.capacity, array_agg(a.name) as amenities, 1-(r.vectors <=> CAST(:query_embedding as vector)) as score FROM rooms r
            JOIN room_types rt ON r.room_type_id = rt.id
            JOIN room_amenity ra ON ra.room_id = r.id
            JOIN amenities a ON a.id = ra.amenity_id
            WHERE (r.status='Available' AND r.capacity >= :capacity) 
            AND NOT EXISTS (
                SELECT 1 FROM bookings b
                JOIN booked_rooms br ON br.booking_id = b.id
                WHERE br.room_id = r.id AND b.status IN ('Confirmed','Pending','Rescheduled') AND b.checkout >= :checkin AND b.checkin <= :checkout
            )
            GROUP BY r.id, rt.type_name, r.details, r.price
            ORDER BY score DESC
            LIMIT :count;
        """
        result = connection.execute(
            text(query),
            {
                "checkin":checkin,
                "checkout":checkout,
                "capacity":capacity,
                "count":count,
                "query_embedding":embedding_str
            }
        )
        rows = result.fetchall()
        if not rows:
            return "No rooms available"
        data = [
            {
                "id": r[0],
                "type": r[1],
                "details": r[2],
                "price": r[3],
                "capacity": r[4],
                "amenities": r[5]
            }
            for r in rows
        ]
        return data