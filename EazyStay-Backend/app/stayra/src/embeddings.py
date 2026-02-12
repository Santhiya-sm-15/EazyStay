from sentence_transformers import SentenceTransformer
from sqlalchemy import text
from app.stayra.src.database import postgres_engine

embedding_model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

def embed_text(text:str):
    """Function for embedding text"""

    embedded_text = embedding_model.encode(text).tolist()
    return embedded_text

def room_embedding():
    """Store room details as vectors"""

    with postgres_engine.begin() as connection:
        query="""
        SELECT r.id, rt.type_name, r.details, array_agg(a.name) as amenities FROM rooms r 
        JOIN room_types rt ON rt.id = r.room_type_id
        JOIN room_amenity ra ON r.id = ra.room_id
        JOIN amenities a ON a.id = ra.amenity_id
        GROUP BY r.id, rt.type_name, r.details;
        """
        rooms = connection.execute(text(query))

        for room in rooms:
            details = f"""{room.type_name} room, {room.details}, amenities {room.amenities}"""
            embedded_details = embed_text(details)
            update_query = "UPDATE rooms SET vectors = :vectors WHERE id = :room_id"
            connection.execute(
                text(update_query),
                {
                    "vectors":embedded_details,
                    "room_id":room.id
                }
            )

room_embedding()