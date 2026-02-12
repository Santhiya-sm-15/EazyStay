from fastapi import APIRouter, WebSocket
from app.utils.websocket_manager import ws_manager

ws_router = APIRouter()

@ws_router.websocket("/ws/rooms")
async def room_socket(websocket: WebSocket):
    await websocket.accept()
    await ws_manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()  # Keep alive
    except:
        ws_manager.disconnect(websocket)
