# System Architecture Document

## Hotel booking System

**Version:** 1.0

**Last Updated:** November 2025

**Technology Stack:** FastAPI + PostgreSQL + MongoDB

1. Executive Summary

The EazyStay Hotel Booking System is a platform built using FastAPI, PostgreSQL, and MongoDB to manage hotel rooms, bookings, payments, and users efficiently. It enables customers to browse rooms, make bookings, and complete payments while providing administrators tools for managing rooms, offers, reports, and dashboards. The system uses JWT-based authentication to ensure secure access and follows a modular architecture for scalability and maintainability. Its hybrid database design supports reliable transactional operations and flexible storage for logs and backups.

2. System Overview

2.1 Purpose

    Centralized management of hotel rooms, bookings, users, and payments
    Role-based access for administrators and customers
    Real-time booking availability and revenue tracking
    Secure authentication and authorization

2.2 Key Features

    Room creation, pricing, and availability management
    Online booking and cancellation workflow
    Payment handling with refund support
    Coupon management and discount application
    Role-based access control (Admin, Customer)
    Dashboard reporting and business analytics

3. High Level Architecture

┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                         │
│        (Angular Web App, Mobile App, Third-party Apps)      │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS/REST
                         │
┌────────────────────────▼────────────────────────────────────┐
│                      FastAPI Application                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Authentication Middleware               │   │
│  │        (JWT Validation & Role-Based Access)          │   │
│  └──────────────────────┬───────────────────────────────┘   │
│                         │                                   │
│  ┌──────────────────────▼───────────────────────────────┐   │
│  │                   API Router Layer                   │   │
│  │  • /auth   • /rooms    • /bookings                   │   │
│  │  • /users  • /payments • /coupons                    │   │
│  │  • /reports • /dashboard                             │   │
│  └──────────────────────┬───────────────────────────────┘   │
│                         │                                   │
│  ┌──────────────────────▼───────────────────────────────┐   │
│  │                Business Logic Layer                  │   │
│  │  • Pricing Rules   • Booking Logic                   │   │
│  │  • Refund Workflow • Coupon Validation               │   │
│  │  • Revenue Stats   • Room Availability Logic         │   │ 
│  └──────────────────────┬───────────────────────────────┘   │
│                         │                                   │
│  ┌──────────────────────▼───────────────────────────────┐   │
│  │              Data Access Layer (ORM/Drivers)         │   │
│  │        SQLAlchemy (PostgreSQL) + Motor (MongoDB)     │   │
│  └──────────────────────┬───────────────────────────────┘   │
└─────────────────────────┼───────────────────────────────────┘
                          │
        ┌─────────────────┼──────────────────────────────┐
        │                 │                              │
┌───────▼────────┐ ┌─────▼──────────┐ ┌─────────────────▼──────────┐
│  PostgreSQL    │ │   MongoDB      │ │    File Storage (GitHub/   │
│ (Primary DB)   │ │ (Logs/Backups) │ │   Cloud Images Upload)     │
└────────────────┘ └────────────────┘ └────────────────────────────┘

4. Component Architecture

4.1 Application Layer Components

    Authentication & Authorization Service
        JWT token creation and validation
        Password hashing (argon2)
        Role-based access control (Admin, Customer)
        Session handling
        Token refresh mechanism

    User Management Service
        User registration and login
        Profile updates
        Role assignment
        Account status management

    Room Management Service
        Room CRUD operations
        Pricing and availability updates
        Room category management
        Image upload and storage integration

    Booking Management Service
        Booking creation and modification
        Availability checking
        Cancellation workflow
        Booking timeline and history

    Payment & Refund Service
        Payment processing
        Refund handling
        Transaction logging
        Payment gateway integration

    Coupon & Discount Service
        Coupon creation and validation
        Discount application
        Expiry and usage tracking
        Promotional offer management

    Reporting & Dashboard Service
        Revenue reports
        Occupancy statistics
        Booking analytics
        Monthly performance dashboards

4.2 Data Layer Components

    PostgreSQL Database
        Primary relational data store
        Booking and payment integrity

    MongoDB Database
        Backup metadata storage
        Log collections
        Audit trail records
        Flexible NoSQL data handling

5. Database Schema Overview

Key Entities

Users: Authentication base, customer/admin profiles
Rooms: Room details, pricing, capacity, categories
Bookings: Customer reservations and booking status
Payments: Transaction details, refunds, and payment logs
Coupons: Discount codes with rules and validity
Reviews: Customer feedback and ratings
Dashboard_Stats: Aggregated analytics and reports

6. Data Flow Diagrams

6.1 Customer Login & Room Booking Flow

    Customer → API Gateway → FastAPI
            │
            ▼
    Auth Middleware
    (Verify JWT)
            │
            ▼
    /rooms/get-available-rooms
            │
            ▼
    Business Logic
    (Check dates & availability rules)
            │
            ▼
    SQLAlchemy ORM
            │
            ▼
    PostgreSQL
            │
            ▼
    (Fetch room details & pricing)
            │
            ▼
    Return JSON Response

6.2 Booking Creation Flow

    Customer → Create Booking → API Gateway → FastAPI
            │
            ▼
    Auth Middleware
    (Verify Role: Customer)
            │
            ▼
    /bookings/create
            │
            ▼
    Validate Input
    (Date range, room availability)
            │
            ▼
    Check Authorization
    (Customer owns session?)
            │
            ▼
    Database Transaction
    (Create booking + update room availability)
            │
            ▼
    Trigger Notifications
    (Email / confirmation message)
            │
            ▼
    Return Success Response

7. Security Architecture

7.1 Authentication Flow

The user logs in through /auth/login, where credentials are validated and both access (15 min) and refresh tokens (7 days) are issued.
Every protected API call includes a JWT in the Authorization header.
Middleware validates the token, extracts the user ID and role, and checks permission rules.
If validation fails, the system returns 401 or 403 accordingly.

7.2 Authorization Matrix (Hotel System Version)

| Role         | Rooms       | Bookings      | Payments | Refunds      | Reports |
| ------------ | ----------- | ------------- | -------- | ------------ | ------- |
| Admin        | Full        | Full          | Full     | Full         | Full    |
| Customer     | Read        | Self          | Self     | None         | None    |

7.3 Security Measures

User passwords are stored using argon2 hashing with unique salts.
All APIs use JWT authentication with short-lived access tokens for safety.
Rate limiting prevents abuse, while Pydantic input validation reduces malformed data risks.
Parameterized queries and ORM models protect against SQL injection.
CORS is restricted to approved frontend domains, and all actions are audit logged.

8. Technology Stack Summary

| **Layer**        | **Technology**  | **Purpose**                      |
| ---------------- | --------------- | -------------------------------- |
| API Framework    | FastAPI         | RESTful API server               |
| Language         | Python 3.11+    | Core backend logic               |
| ORM              | SQLAlchemy      | Database abstraction layer       |
| Database         | PostgreSQL 15+  | Primary relational data store    |
| Authentication   | JWT + argon2    | Secure login/token system        |
| Validation       | Pydantic        | Input & schema validation        |
| Documentation    | OpenAPI/Swagger | Auto-generated API documentation |

9. Code Structure

app/
│
├── auth/                    # Authentication Module
│   ├── hashing.py           # Password hashing utilities
│   ├── jwt_handler.py       # JWT creation/validation
│   ├── jwt_bearer.py        # JWT Auth dependency
│
├── backups/                 # Backup & restore logic (PG & Mongo)
│
├── core/                    # Core App Settings
│   ├── config.py            # Environment config 
│   ├── database.py          # DB connections (Postgres & Mongo)
│   ├── dependencies.py      # Common dependencies
│   └── utils.py             # Utility functions
│
├── crud/                    # CRUD Operations (Postgres)
│   ├── booking_crud.py
│   ├── coupon_crud.py
│   ├── dashboard_crud.py
│   ├── feedback_crud.py
│   ├── payment_crud.py
│   ├── report_crud.py
│   ├── room_crud.py
│   └── user_crud.py
│   └── backup_restore_crud.py
│   └── content_crud.py
│   └── token_crud.py
│
├── models/                  # SQLAlchemy Models (Postgres ORM)
│   ├── booking_model.py
│   ├── room_model.py
│   ├── user_model.py
│   ├── coupon_model.py
│   ├── payment_model.py
│   └── backup_restore_model.py
│   └── content_model.py
│   └── feedback_model.py
│   └── token_model.py
│
├── reports/                 # Reports generation (PDF/Excel)
│
├── routers/                 # API Routes
│   ├── booking_router.py
│   ├── coupon_router.py
│   ├── dashboard_router.py
│   ├── payment_router.py
│   ├── feedback_router.py
│   ├── report_router.py
│   ├── room_router.py
│   └── user_router.py
│   └── backup_restore_router.py
│   └── content_router.py
│
├── schemas/                 # Pydantic Schemas
│   ├── booking_schema.py
│   ├── room_schema.py
│   ├── user_schema.py
│   ├── payment_schema.py
│   └── coupon_schema.py
│   └── backup_restore_schema.py
│   └── feedback_schema.py
│
├── static/
│   ├── images/              # Static images
│   └── js/
│       └── dashboard.js     # Dashboard charts
│
├── templates/               # Jinja2 HTML Templates
│   └── dashboard.html       # Admin dashboard
│
├── utils/
│   ├── github_storage.py    # File upload to GitHub
│   ├── notifications.py     # Email/Notification service
│   └── helpers.py           # Common helpers
│
├── main.py                  # FastAPI entry point
├── requirements.txt         # Dependencies
└── seed.py                  # Seed default data


9. Contact & Support

Developer: Santhiya S
Email: santhiyasm15@gmail.com
Documentation: /docs