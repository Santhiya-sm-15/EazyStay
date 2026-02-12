# **EazyStay – Backend (FastAPI + PostgreSQL + MongoDB)**

EazyStay is a hotel booking platform that provides room booking, payments, coupons, dashboards, backups, and reporting features.
This repository contains the **backend** built with **FastAPI**, **PostgreSQL**, **MongoDB**

---

## 🚀 **Tech Stack**

### **Backend**

* **FastAPI** (Python)
* **PostgreSQL** (Primary DB)
* **MongoDB** (Secondary DB – cms, logs)
* **SQLAlchemy ORM**
* **Pydantic Schemas**
* **Jinja2 Templates** (for admin dashboard)
* **JWT Authentication**
* **GitHub Storage** (file uploads)

---

## 📁 **Project Structure**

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

---

## ⚙️ **Setup & Installation**

### 1️⃣ Clone the repository
sh
git clone https://github.com/<youruser>/EazyStay-Backend.git
cd EazyStay-Backend

### 2️⃣ Create and activate virtual environment
sh
python -m venv venv
venv\Scripts\activate   

### 3️⃣ Install dependencies
sh
pip install -r requirements.txt

### 4️⃣ Configure Environment Variables

Create a `.env` file in the project root:

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_NAME=eazystay

MONGO_URL=mongodb://localhost:27017
MONGO_DB=eazystay_logs

SECRET_KEY=yourJWTsecret
ALGORITHM=HS256

GITHUB_TOKEN=xxxx
GITHUB_REPO=xxxx

---

## ▶️ **Run the Server**
sh
uvicorn app.main:app --reload

API will run at:

http://127.0.0.1:8000

Swagger Docs:

http://127.0.0.1:8000/docs

---

## 🔐 **Modules Overview**

### **Authentication**

* JWT login
* Token refresh handler
* Password hashing using **argon2**

### **Bookings**

* Create booking
* Cancel booking
* Check availability
* Dashboard overview

### **Rooms**

* Add/Edit/Delete rooms
* Upload images
* Manage room types & pricing

### **Payments**

* Refunds
* Payment history
* Transaction logs

### **Coupons**

* Validate, apply & manage coupons

### **Dashboard**

* Revenue charts
* Booking statistics
* Monthly reports

### **Backups**

* Automated PostgreSQL dump
* MongoDB storage for logs/backup metadata

---

## 📊 **Admin Dashboard**

Located inside:

templates/dashboard.html
static/js/dashboard.js

Uses:

* Chart.js
* Jinja2

---

## 📦 **Database**

### PostgreSQL:

Stores:

* Users
* Rooms
* Bookings
* Payments
* Coupons

### MongoDB:

Stores:

* Backups
* Activity logs
 
 