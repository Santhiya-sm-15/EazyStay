from typing import List, Literal, Optional 
from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, Query, Request, UploadFile, status 
from fastapi.security import OAuth2PasswordRequestForm 
from pydantic import EmailStr, ValidationError
from sqlalchemy.orm import Session 
from app.core.dependencies import get_db 
from app.schemas.user_schema import EmailSchema, OTPSchema, PasswordReset, QueryRequest, ScopeCreate, ScopeResponse, UserCreate, UserResponse, RoleResponse, UserUpdate 
from app.crud.user_crud import accountDeletionRequest, accountSignup, addScope, addScopeToRole, createRole, deleteRole, deleteScope, filterUsers, getAccountDeletionRequest, getAllRoles, getAllScopes, getUserById, removeScopeFromRole, replyAccountDeletionRequest, resetPassword, createUser, getAllUsers, accountLogin, accountLogout, resetPasswordLink, searchUsers, sendOtp, sendQuery, updateProfileImage, updateUser, validateResetToken, verifyOtp 
from app.auth.jwt_handler import get_current_user, require_scope 

user_router = APIRouter(prefix="/users", tags=["Users"]) 
role_router = APIRouter(tags=["Roles/Scopes"]) 

@user_router.post("/send-otp",description="Allows a guest user to sign up and create an account.") 
def send_otp(data:EmailSchema,background_tasks:BackgroundTasks,db:Session=Depends(get_db)): 
    try:
        return sendOtp(data.email,db,background_tasks) 
    except Exception as e:
        raise HTTPException(status_code=400,detail=str(e))
    
@user_router.post("/verify-otp",description="Email verification to register as user.")
def verify_otp(data:OTPSchema,db:Session=Depends(get_db)):
    return verifyOtp(data.otp,data.email,db)

@user_router.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED,description="Allows a guest user to sign up and create an account.") 
def signup(user: UserCreate,db:Session=Depends(get_db)): 
    try:
        return accountSignup(user,db) 
    except Exception as e:
        raise HTTPException(status_code=400,detail=str(e))

@user_router.post("/create",response_model=UserResponse,description="Allows an Admin to manually create a new user account.",dependencies=[Depends(require_scope(["admin:full"]))]) 
def create_user(role_id:int,user:UserCreate,db:Session=Depends(get_db)): 
    try:
        return createUser(role_id,user,db) 
    except Exception as e:
        raise HTTPException(status_code=400,detail=str(e))

@user_router.get("/",description="Retrieve a list of all registered users. Accessible only by Admins.",dependencies=[Depends(require_scope(["admin:full"]))]) 
def get_all_users(db:Session=Depends(get_db)): 
    try:
        return getAllUsers(db) 
    except Exception as e:
        raise HTTPException(status_code=400,detail=str(e))
    
@user_router.get("/filter",description="Filter users based on status and role. Accessible only by Admins",dependencies=[Depends(require_scope(["admin:full"]))]) 
def filter_users(status:List[str],roles:List[str],searchText:str,currentPage:int,itemsPerPage:int,db:Session=Depends(get_db)):
    return filterUsers(status,roles,searchText,currentPage,itemsPerPage,db)

@user_router.get("/search",description="Search users based on name, email, mobile number, role, or status. Accessible only by Admins.",dependencies=[Depends(require_scope(["admin:full"]))]) 
def search_users(column: str = Query(...,description="Select column to search",enum=["name", "email", "mobile_number", "status","role"]), value: str = Query(..., description="Enter value to search for"),db: Session = Depends(get_db)): 
    try:
        return searchUsers(column,value,db) 
    except Exception as e:
        raise HTTPException(status_code=400,detail=str(e))

@user_router.get("/profile",description="Retrieve the profile details of a specific user. A user can view only their own profile.") 
def profile(db:Session=Depends(get_db),payload = Depends(get_current_user)): 
    try:
        return getUserById(payload["id"],db) 
    except Exception as e:
        raise HTTPException(status_code=400,detail=str(e))

@user_router.post("/login",description="Authenticates a user using email and password.") 
def login(user:OAuth2PasswordRequestForm=Depends(),db:Session=Depends(get_db)): 
    return accountLogin(user,db) 

@user_router.put("/logout",description="Logout the currently logged-in user.") 
def logout(request: Request, db:Session=Depends(get_db)): 
    return accountLogout(request,db) 

@user_router.post("/reset-password-link",description="Reset password link is generated and send to the registered mail.")
def send_password_link(email:EmailSchema,background_tasks:BackgroundTasks,db:Session=Depends(get_db)):
    return resetPasswordLink(email.email,db,background_tasks)

@user_router.get("/validate-token",description="Allows a user to validate the token reset their password.") 
def validate_reset_token(token:str,db:Session=Depends(get_db)):
    return validateResetToken(token,db) 

@user_router.put("/reset-password",description="Allows a user to reset their password") 
def reset_password(params:PasswordReset,db:Session=Depends(get_db)): 
    token=params.token
    password=params.password
    return resetPassword(token,password,db) 

@user_router.put("/update-profile",description="Update the details of your own user account.") 
def update_user(user_details:UserUpdate,db:Session=Depends(get_db),payload = Depends(get_current_user)): 
    return updateUser(user_details,db) 

@user_router.put("/update-profile-image",description="Update the profile image of your own user account.")
async def update_profile_image(user_id: int = Form(...),img: UploadFile | None = File(None),db:Session=Depends(get_db),payload=Depends(get_current_user)):
    return await updateProfileImage(user_id,img,db)

@user_router.post("/account-delete-request",description="User can send account deletion request to admin.")
def account_deletion_request(db:Session=Depends(get_db),payload=Depends(get_current_user)):
    if payload["role_id"]!=1:
        raise HTTPException(status_code=403,detail="Only user can request account deletion")
    return accountDeletionRequest(payload["id"],db)

@user_router.delete("/{request_id}",description="Deactivate a user account based on request. Accessible only by Admins.",dependencies=[Depends(require_scope(["admin:full"]))]) 
def reply_account_deletion_request(request_id:int,status:Literal["Accept","Reject"],db:Session=Depends(get_db)): 
    return replyAccountDeletionRequest(request_id,status,db) 

@user_router.get("/account-deletion-requests",description="Get all account deletion request. Accessible only by admin.",dependencies=[Depends(require_scope(["admin:full"]))])
def get_account_deletion_request(db:Session=Depends(get_db)):
    return getAccountDeletionRequest(db)

@user_router.post("/send-query",description="Customer/Guest can raise a query through mail.")
def send_query(data:QueryRequest,background_tasks:BackgroundTasks):
    return sendQuery(data,background_tasks)

@role_router.post("/roles/create",response_model=RoleResponse,description="Create a new user role. Accessible only by Admins.",dependencies=[Depends(require_scope(["admin:full"]))]) 
def add_role(role_name:str,scopes:List[int]=Query(...),db:Session=Depends(get_db)): 
    return createRole(role_name,scopes,db) 

@role_router.get("/roles/", response_model=List[RoleResponse],description="Retrieve all available user roles. Accessible only by Admins.",dependencies=[Depends(require_scope(["admin:full"]))]) 
def get_all_roles(db:Session=Depends(get_db)): 
    return getAllRoles(db) 

@role_router.delete("/roles/{role_id}",description="Delete a user role. Accessible only by Admins.",dependencies=[Depends(require_scope(["admin:full"]))]) 
def delete_role(role_id:int,db:Session=Depends(get_db)): 
    return deleteRole(role_id,db) 

@role_router.post("/scopes/create",description="Create a new scope. Accessible only to Admins.",response_model=ScopeResponse,dependencies=[Depends(require_scope(["admin:full"]))]) 
def create_scope(scope:ScopeCreate=Depends(),db:Session=Depends(get_db)): 
    return addScope(scope,db) 

@role_router.get("/scopes/",description="Retrieve all available scopes",response_model=List[ScopeResponse],dependencies=[Depends(require_scope(["admin:full"]))]) 
def get_all_scopes(db:Session=Depends(get_db)): 
    return getAllScopes(db) 

@role_router.delete("/scopes/{scope_id}",description="Delete a scope. Accessible to admin only",dependencies=[Depends(require_scope(["admin:full"]))]) 
def delete_scope(scope_id:int,db:Session=Depends(get_db)): 
    return deleteScope(scope_id,db) 

@role_router.post("/role/{role_id}/scope/{scope_id}",description="Scope is added to particular role. Accessible to admin only",dependencies=[Depends(require_scope(["admin:full"]))]) 
def add_scope_to_role(role_id:int,scope_id:int,db:Session=Depends(get_db)): 
    return addScopeToRole(role_id,scope_id,db)

@role_router.delete("/role/{role_id}/scope/{scope_id}",description="Scope is removed from particular role. Accessible to admin only",dependencies=[Depends(require_scope(["admin:full"]))]) 
def remove_scope_to_role(role_id:int,scope_id:int,db:Session=Depends(get_db)): 
    return removeScopeFromRole(role_id,scope_id,db)