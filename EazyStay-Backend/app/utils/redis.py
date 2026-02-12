import redis

r = redis.Redis(host='localhost', port=6379, db=0, decode_responses=True)

LOCK_TTL_SECONDS = 300  # 5 minutes lock

def lockRoom(room_id: int):
    if isLocked(room_id):
        return False
    r.set(f"room_lock:{room_id}", "locked", ex=300)
    return {"success": True}

def unlockRoom(room_id: int):
    r.delete(f"room_lock:{room_id}")
    return {"success": True}

def isLocked(room_id: int) -> bool:
    key = f"room_lock:{room_id}"
    return r.exists(key)
