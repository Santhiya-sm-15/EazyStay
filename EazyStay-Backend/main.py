from datetime import datetime
import time
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from fastapi import Depends, FastAPI, HTTPException, Request
from app.auth.jwt_handler import create_access_token, verify_refresh_token
from app.crud.token_crud import is_refresh_token_revoked
from app.core.database import Base, engine
from app.core.dependencies import get_db
from app.routers.dashboard_router import dashboard_router
from app.routers.report_router import report_router
from app.routers.backup_restore_router import backup_restore_router
from app.routers.content_router import content_router
from app.routers.feedback_router import feedback_router
from app.routers.coupon_router import coupon_router, coupon_type_router
from app.routers.booking_router import booking_router
from app.routers.room_router import room_router, room_type_router, amenity_router
from app.routers.user_router import user_router, role_router
from app.routers.payment_router import payment_router
from app.routers.websocket_router import ws_router
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import log_collection
from app.core.config import settings
from app.scheduler.scheduler import start_scheduler
from app.stayra.graph import chat_router

app=FastAPI(title="EazyStay - Hotel Booking",version="1.0")

Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173","http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(user_router)
app.include_router(role_router)
app.include_router(room_router)
app.include_router(room_type_router)
app.include_router(amenity_router)
app.include_router(booking_router)
app.include_router(payment_router)
app.include_router(feedback_router)
app.include_router(coupon_router)
app.include_router(coupon_type_router)
app.include_router(content_router)
app.include_router(backup_restore_router)
app.include_router(report_router)
app.include_router(dashboard_router)
app.include_router(ws_router)
app.include_router(chat_router)

app.mount("/static", StaticFiles(directory="app/static"), name="static")

@app.on_event("startup")
def start():
    start_scheduler()

EXCLUDE_PATH=["/docs","/openapi.json"]
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    duration = time.time() - start_time
    if request.method in ["POST","PUT","DELETE"] and request.url.path not in EXCLUDE_PATH:
        log_data={
            "method":request.method,
            "url":str(request.url),
            "path":request.url.path,
            "status_code":response.status_code,
            "response_time":duration,
            "timestamp":datetime.now()
        }
        await log_collection.insert_one(log_data)
    return response

@app.get("/")
def welcome():
    return {"message":"Welcome to EazyStay - Hotel Booking"}

@app.get("/refresh",description="Generate new access token using refresh token")
def refresh_access_token(request: Request, db: Session = Depends(get_db)):
    refresh_token = request.cookies.get("refresh_token")
    if not refresh_token:
        raise HTTPException(status_code=401, detail="Missing refresh token")

    payload = verify_refresh_token(refresh_token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")

    if is_refresh_token_revoked(db, payload.get("jti")):
        raise HTTPException(status_code=401, detail="Refresh token has been revoked")

    user_id = payload.get("id")
    email = payload.get("sub")
    role_id = payload.get("role_id")
    scopes = payload.get("scopes") or []

    token_data = {"sub": email, "id": user_id, "role_id": role_id}
    access_token, jti_access, expire_access = create_access_token(token_data,scopes)

    response = JSONResponse({"access_token": access_token, "token_type": "bearer"})  
    response.set_cookie(key="access_token", value=access_token, httponly=True, samesite="lax",secure=False,max_age=settings.access_token_expire_minutes*60) 
    return response