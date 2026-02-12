from datetime import datetime, timedelta
import random
import secrets
from typing import List
from fastapi import BackgroundTasks, HTTPException, Request, UploadFile
from fastapi.security import OAuth2PasswordRequestForm 
from pydantic import EmailStr
from sqlalchemy import or_
from sqlalchemy.orm import Session 
from app.auth.hashing import hash_data, verify_data 
from app.crud.token_crud import get_scopes_for_role, revoke_refresh_token, save_refresh_token 
from app.models.token_model import RefreshToken
from app.models.user_model import OTP, AccountDeletionRequest, PasswordResetToken, Scope, User, Role, RoleScope 
from app.schemas.user_schema import QueryRequest, ScopeCreate, UserCreate, UserUpdate 
from app.auth.jwt_handler import create_access_token, create_refresh_token, verify_refresh_token 
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.utils.helpers import upload_image_to_github
from app.utils.github_storage import github_storage 
from app.utils.notifications import send_otp, send_query_to_admin, send_resetpassword_link

def sendOtp(email:str,db:Session,background_tasks:BackgroundTasks):
    existing = db.query(User).filter(User.email==email).first()
    if existing:
        raise HTTPException(status_code=400,detail="Email already exists")
    otp = str(random.randint(100000, 999999))
    otp_entry = OTP(
        email=email,
        otp=otp,
        expires_at=datetime.utcnow() + timedelta(minutes=2)
    )
    db.add(otp_entry)
    db.commit()
    background_tasks.add_task(send_otp,email,otp,"Email verification")
    return {"message": "OTP sent to email"}

def verifyOtp(otp: str,email:str, db: Session):
    otp_entry = db.query(OTP).filter(OTP.email == email,OTP.otp == otp).first()

    if not otp_entry:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    if otp_entry.expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="OTP expired")

    db.delete(otp_entry)
    db.commit()

    return {"message":"otp verified"}

def accountSignup(user:UserCreate,db:Session): 
    # Check if email exists 
    existing_user = db.query(User).filter(User.email == user.email).first() 
    if existing_user: 
        raise HTTPException(status_code=400, detail="Email already registered") 
    new_user = User( 
        name=user.name, 
        email=user.email, 
        password=hash_data(user.password), 
        date_of_birth=user.date_of_birth, 
        mobile_number=user.mobile_number, 
        role_id=1, 
        status="logout" 
    ) 
    db.add(new_user) 
    db.commit() 
    db.refresh(new_user) 
    return new_user 

def createUser(role_id:int,user:UserCreate,db:Session): 
    # Check if email exists 
    existing_user = db.query(User).filter(User.email == user.email).first() 
    if existing_user: 
        raise HTTPException(status_code=400, detail="Email already registered") 
    new_user = User( 
        name=user.name, 
        email=user.email, 
        password=hash_data(user.password), 
        date_of_birth=user.date_of_birth, 
        mobile_number=user.mobile_number, 
        role_id=role_id, 
        status="logout" 
    ) 
    db.add(new_user) 
    db.commit() 
    db.refresh(new_user) 
    return new_user 

def getAllUsers(db:Session): 
    users = db.query(User).all()
    users_list=[]
    if not users: 
        raise HTTPException(status_code=404,detail="No Users not found") 
    for u in users:
        users_list.append({
            "id":u.id,
            "name":u.name,
            "email":u.email,
            "role":u.role.role_name,
            "mobile_number":u.mobile_number,
            "date_of_birth":u.date_of_birth,
            "image":u.profile_image,
            "status":u.status
        })
    users_list.sort(key=lambda u:u["id"])
    return users_list

def filterUsers(status:List[str],roles:List[str],searchText:str,currentPage:int,itemsPerPage:int,db:Session):
    query = db.query(User).join(Role)
    if status:
        query = query.filter(User.status.in_(status))
    if roles:
        query = query.filter(Role.role_name.in_(roles))
    if searchText:
        query = query.filter(
            or_(
                User.name.ilike(f"%{searchText}%"),
                User.email.ilike(f"%{searchText}%"),
                User.status.ilike(f"%{searchText}%"),
                Role.role_name.ilike(f"%{searchText}%")
            )
        )
    total_users = query.count()
    users = query.limit(itemsPerPage).offset((currentPage-1)*itemsPerPage).all()
    return {
        "total_users":total_users,
        "users":users
    }

def getUserById(user_id:int,db:Session): 
    user = db.query(User).where(User.id == user_id).first() 
    if not user: 
        raise HTTPException(status_code=404,detail="User not found") 
    return {
        "id":user.id,
        "name":user.name,
        "email":user.email,
        "role":user.role.role_name,
        "mobile_number":user.mobile_number,
        "date_of_birth":user.date_of_birth,
        "image":user.profile_image
    } 

def accountLogin(request: OAuth2PasswordRequestForm, db: Session): 
    user = db.query(User).filter(User.email == request.username,User.status != "inactive").first() 
    if not user or not verify_data(request.password, user.password): 
        raise HTTPException(status_code=401, detail="Invalid credentials") 
    data = {"sub": user.email, "id": user.id, "role_id": user.role_id} 
    scopes = get_scopes_for_role(db, user.role_id) 
    access_token, _, _ = create_access_token(data,scopes) 
    refresh_token, refresh_jti, refresh_expire = create_refresh_token(data,scopes) 
    save_refresh_token(db, user.id, refresh_jti, refresh_expire) 
    user.status = "login" 
    db.commit() 
    response = JSONResponse({ "message": "Login successful", "access_token": access_token, "refresh_token": refresh_token,"token_type":"bearer" }) 
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, samesite="lax",secure=False,max_age=settings.refresh_token_expire_days*24*60*60) 
    response.set_cookie(key="access_token", value=access_token, httponly=True, samesite="lax",secure=False,max_age=settings.access_token_expire_minutes*60) 
    return response 

def accountLogout(request: Request, db: Session): 
    refresh_token = request.cookies.get("refresh_token") 
    if not refresh_token: 
        raise HTTPException(status_code=400, detail="No refresh token found") 
    payload = verify_refresh_token(refresh_token) 
    user_id=payload["id"]
    revoke_refresh_token(db, payload["jti"]) 
    user = db.query(User).filter(User.id == user_id).first() 
    if user: 
        user.status = "logout" 
        db.commit() 
    response = JSONResponse({"message": "User logged out successfully"}) 
    response.delete_cookie("refresh_token") 
    response.delete_cookie("access_token") 
    return response

def updateUser(user_details:UserUpdate,db:Session): 
    user = db.query(User).filter(User.id==user_details.id).first()
    if not user: 
        raise HTTPException(status_code=404,detail="User not found") 
    if user_details.name: 
        user.name=user_details.name 
    if user_details.date_of_birth: 
        user.date_of_birth=user_details.date_of_birth 
    if user_details.mobile_number: 
        user.mobile_number=user_details.mobile_number 
    db.commit() 
    db.refresh(user) 
    return user 

async def updateProfileImage(user_id:int,img:UploadFile|None,db:Session):
    user = db.query(User).filter(User.id==user_id).first()
    if not user:
        raise HTTPException(status_code=404,detail="User not found")
    if user.profile_image:
        github_storage.delete_image(user.profile_image)
    if img:
        image_url=await upload_image_to_github(img,"profile",img.filename)
        user.profile_image=image_url
    else:
        github_storage.delete_image(user.profile_image)
        user.profile_image=None
    db.commit()
    return {"message":"Profile image updated"}

def resetPasswordLink(email:str,db:Session,background_tasks:BackgroundTasks):
    user = db.query(User).filter(User.email==email).first()
    if user:
        token = secrets.token_urlsafe(32) 
        expires_at = datetime.utcnow() + timedelta(minutes=10)
        reset_token = PasswordResetToken(
            user_id=user.id,
            token=token,
            expires_at=expires_at
        )
        db.add(reset_token)
        db.commit()
        background_tasks.add_task(send_resetpassword_link, to_email=email, token=token, user_name=user.name)
    return {"message": "If this email is registered, a reset link has been sent."}

def validateResetToken(token:str,db:Session): 
    token_entry = db.query(PasswordResetToken).filter(PasswordResetToken.token == token,PasswordResetToken.expires_at >= datetime.utcnow()).first()

    if not token_entry:
        raise HTTPException(status_code=400, detail="Invalid or expired token.")
    return {"message":True}

def resetPassword(token:str,new_password:str,db:Session): 
    token_entry = db.query(PasswordResetToken).filter(PasswordResetToken.token == token,PasswordResetToken.expires_at >= datetime.utcnow()).first()

    if not token_entry:
        raise HTTPException(status_code=400, detail="Invalid or expired token.")

    user = db.query(User).filter(User.id == token_entry.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    user.password = hash_data(new_password)
    tokens = db.query(RefreshToken).filter(RefreshToken.user_id==user.id).all()
    for t in tokens:
        t.is_revoked=True
    db.delete(token_entry)
    db.commit()
    return {"message": "Password reset successfully."}

def searchUsers(column: str,value: str,db: Session): 
    column_map = { "name": User.name, "email": User.email, "mobile_number": User.mobile_number, "status": User.status, "role": Role.role_name } 
    col = column_map[column] 
    query = db.query(User).join(Role, User.role_id == Role.id, isouter=True) 
    results = query.filter(col.ilike(f"%{value}%")).all() 
    if not results: 
        raise HTTPException(status_code=404, detail="No matching users found")
    return results

def accountDeletionRequest(user_id:int,db:Session):
    user=db.query(User).filter(User.id==user_id,User.status!="inactive").first()
    if not user:
        raise HTTPException(status_code=404,detail="User not found")
    existing_request = db.query(AccountDeletionRequest).filter(AccountDeletionRequest.user_id==user_id,AccountDeletionRequest.status!="Pending").first()
    if existing_request:
        raise HTTPException(status_code=409,detail="Request must be submitted only once. Wait until processing.")
    request=AccountDeletionRequest(user_id=user_id,status="Pending")
    db.add(request)
    db.commit()
    db.refresh(request)
    return request

def replyAccountDeletionRequest(request_id:int,status:str,db:Session):
    existing_request = db.query(AccountDeletionRequest).filter(AccountDeletionRequest.id==request_id,AccountDeletionRequest.status=="Pending").first()
    if not existing_request:
        raise HTTPException(status_code=404,detail="Request not found or Already replied")
    existing_request.status=status
    if status=="Accept":
        existing_request.user.status="inactive"
    db.commit()
    db.refresh(existing_request)
    return existing_request

def getAccountDeletionRequest(db:Session):
    request=db.query(AccountDeletionRequest).all()
    if not request:
        raise HTTPException(status_code=404,detail="No deletion request found")
    return request

def sendQuery(data:QueryRequest,background_tasks:BackgroundTasks):
    background_tasks.add_task(send_query_to_admin,data.email,data.name,data.message)
    return {"message":"Mesage sent successfully"}

def createRole(role_name:str,scopes:List[int],db:Session): 
    existing_role = db.query(Role).filter(Role.role_name==role_name).first() 
    if existing_role: 
        raise HTTPException(status_code=400, detail="Role already created") 
    selected_scopes = db.query(Scope).filter(Scope.id.in_(scopes)).all() 
    new_role = Role(role_name=role_name,scopes=selected_scopes) 
    db.add(new_role) 
    db.commit() 
    db.refresh(new_role) 
    return new_role 

def getAllRoles(db:Session): 
    roles = db.query(Role).all() 
    if not roles: 
        raise HTTPException(status_code=404,detail="User role not found") 
    return roles 

def deleteRole(role_id:int,db:Session): 
    role = db.query(Role).filter(Role.id==role_id).first() 
    if not role: 
        raise HTTPException(status_code=404,detail="User role not found") 
    db.delete(role) 
    db.commit() 
    return {"message":"User role deleted successfully"} 

def addScope(scope:ScopeCreate,db:Session): 
    result = db.query(Scope).filter(Scope.scope==scope.scope).first() 
    if result: 
        raise HTTPException(status_code=403,detail="Scope already added") 
    new_scope = Scope(scope=scope.scope,description=scope.description) 
    db.add(new_scope) 
    db.commit() 
    db.refresh(new_scope) 
    return new_scope 

def deleteScope(scope_id:int,db:Session): 
    scope = db.query(Scope).filter(Scope.id==scope_id).first() 
    if not scope: 
        raise HTTPException(status_code=404,detail="Scope not found") 
    db.delete(scope) 
    db.commit() 
    return {"message":"Scope deleted successfully"} 

def getAllScopes(db:Session): 
    scopes = db.query(Scope).all() 
    if not scopes: 
        raise HTTPException(status_code=404,detail="Scope not found") 
    return scopes 

def addScopeToRole(role_id:int,scope_id:int,db:Session): 
    role_scope = db.query(RoleScope).filter(RoleScope.role_id==role_id,RoleScope.scope_id==scope_id).first() 
    if role_scope: 
        raise HTTPException(status_code=403,detail="Scope for this role is already added") 
    new_role_scope = RoleScope(role_id=role_id,scope_id=scope_id) 
    db.add(new_role_scope) 
    db.commit() 
    db.refresh(new_role_scope) 
    return new_role_scope

def removeScopeFromRole(role_id:int,scope_id:int,db:Session): 
    role_scope = db.query(RoleScope).filter(RoleScope.role_id==role_id,RoleScope.scope_id==scope_id).first() 
    if not role_scope: 
        raise HTTPException(status_code=404,detail="Scope for this role is not found") 
    db.delete(role_scope)
    db.commit()  
    return {"message":f"Scope {scope_id} for this role {role_id} is deleted successfully"}