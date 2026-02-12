# Authentication & Role Documentation

**Project:** Hotel Booking System (FastAPI)

**Version:** v1.0

**Last Updated:** 14-Nov-2025

## Overview

This document explains how **authentication** and **role-based access control (RBAC)** are implemented in the backend system built with **FastAPI**.

It covers login/registration flow, token management, and permissions assigned to each user role.

## Authentication Flow

| **Step**                | **Description**                                                          |
| ----------------------- | ------------------------------------------------------------------------ |
| **1. Register**         | User registers using email and password (optionally with a role).        |
| **2. Login**            | System verifies credentials and issues both Access and Refresh tokens.   |
| **3. Access Token**     | Short-lived JWT (e.g., 5 min) used for authenticated API requests.       |
| **4. Refresh Token**    | Long-lived JWT (e.g., 7 days) used to generate new access tokens.        |
| **5. Token Revocation** | Logout invalidates the refresh token (stored in DB).                     |
| **6. Protected Routes** | Middleware verifies token validity and user role before allowing access. |

## JWT Token Example

{
    "exp": expire,
    "type": "access",
    "scopes": scopes,
    "jti": jti,
    "sub": "user@example.com",
    "user_id":1,
    "role_id": 1
}

## Authentication Endpoints

| **Method** | **Endpoint**                   | **Description**                 | **Auth Required**  |
| ---------- | ------------------------------ | ------------------------------- | -----------------  |
| **POST**   | `/users/signup`                | Register new user               | ❌ No              |
| **POST**   | `/users/login`                 | Login and get JWT tokens        | ❌ No              |
| **POST**   | `/refresh`                     | Refresh expired access token    | ✅ Yes             |
| **POST**   | `/users/logout`                | Logout and revoke refresh token | ✅ Yes             |
| **POST**   | `/users/forgot-password`       | Request password reset          | ❌ No              |
| **POST**   | `/users/reset-password`        | Reset password using token/OTP  | ❌ No              |


## Role-Based Access Control (RBAC)

| **Role**     | **Description**                                        | **Example Permissions**                                                               |
| ------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| **Admin**    | Full system control and management                     | Manage users, manage bookings, manage rooms, view all reports                         |
| **User**     | user who books rooms and manages their own profile     | Create & view bookings, update profile, cancel and reschedule booking                 |

## Role permissions matrix

| **Resource** | **Action** | **Admin**   | **Customer**     |
| ------------ | ---------- | ---------   | ---------------- |
| **User**     | Create     | ✅         | ❌                |
| **User**     | Read       | ✅         | ✅ (Self Only)    |
| **User**     | Update     | ✅         | ✅ (Self Only)    |
| **User**     | Delete     | ✅         | ❌                |
| **Booking**  | Create     | ✅         | ✅                |
| **Booking**  | Read       | ✅         | ✅ (Own Bookings) |
| **Booking**  | Update     | ✅         | ✅ (Own Bookings) |
| **Booking**  | Delete     | ✅         | ❌                |
| **Rooms**    | Manage     | ✅         | ❌                |
| **Payments** | View       | ✅         | ✅ (Own Payments) |
| **Reports**  | Generate   | ✅         | ❌                |

## Middleware & Token Validation

All protected routes include a dependency that validates tokens and roles.

## sample exmaple:

    from fastapi import Depends
    from auth.dependencies import get_current_user

    @user_router.get("/profile",response_model=UserResponse,description="Retrieve the profile details of a specific user. A user can view only their own profile.") 
    def profile(db:Session=Depends(get_db),payload = Depends(get_current_user)): 
        try:
            return getUserById(payload["id"],db) 
        except Exception as e:
            raise HTTPException(status_code=400,detail=str(e))

- get_current_user() performs:
    - JWT decoding and signature validation
    - Revocation status check (in DB)
    - Role authorization for route access

## Role based dependency

    def require_scope(required_scopes: List[str]):
        def wrapper(current=Depends(get_current_user)):
            user_scopes = current.get("scopes", [])
            # Check if user has any of the required scopes
            if not any(scope in user_scopes for scope in required_scopes):
                raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,detail="Insufficient scope.")
            return current
        return wrapper

## usage example:

    @user_router.get("/", response_model=List[UserResponse],description="Retrieve a list of all registered users. Accessible only by Admins.",dependencies=[Depends(require_scope(["admin:full"]))]) 
    def get_all_users(db:Session=Depends(get_db)): 
        try:
            return getAllUsers(db) 
        except Exception as e:
            raise HTTPException(status_code=400,detail=str(e))

## Token Expiry Policy

| Token Type    | Lifetime  | Storage            | Rotation                    |
| ------------- | --------- | ------------------ | --------------------------- |
| Access Token  | 5 minutes | In-memory / Header | Auto-rotated via refresh    |
| Refresh Token | 7 days    | DB                 | Revoked on logout or expiry |

## Example Sequence (Login → Access → Refresh → Logout)

1. User logs in → receives Access + Refresh tokens
2. Access API using Access token
3. When Access token expires → send Refresh token to `/refresh`
4. New Access token issued
5. On logout → Refresh token revoked in DB
