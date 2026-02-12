# EazyStay - Hotel Booking API Documentation

**Version:** 1.0

**Generated on:** 2025-11-14 09:45:15


---
API Documentation
---


## `/users/signup`

### POST: Signup

**Description:** Allows a guest user to sign up and create an account.

**Tags:** Users


**Request Body Example:**


**Responses:**

- `201` — Successful Response

- `422` — Validation Error


---


## `/users/create-user`

### POST: Create User

**Description:** Allows an Admin to manually create a new user account.

**Tags:** Users


**Parameters:**

- `role_id` (query) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/users/`

### GET: Get All Users

**Description:** Retrieve a list of all registered users. Accessible only by Admins.

**Tags:** Users


**Responses:**

- `200` — Successful Response


---


## `/users/search`

### GET: Search Users

**Description:** Search users based on name, email, mobile number, role, or status. Accessible only by Admins.

**Tags:** Users


**Parameters:**

- `column` (query) — Select column to search

- `value` (query) — Enter value to search for


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/users/profile`

### GET: Profile

**Description:** Retrieve the profile details of a specific user. A user can view only their own profile.

**Tags:** Users


**Responses:**

- `200` — Successful Response


---


## `/users/login`

### POST: Login

**Description:** Authenticates a user using email and password.

**Tags:** Users


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/users/logout`

### POST: Logout

**Description:** Logout the currently logged-in user.

**Tags:** Users


**Responses:**

- `200` — Successful Response


---


## `/users/reset-password`

### PUT: Reset Password

**Description:** Allows a user to reset their password after login.

**Tags:** Users


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/users/update-profile`

### PUT: Update User

**Description:** Update the details of your own user account.

**Tags:** Users


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/users/account-delete-request`

### POST: Account Deletion Request

**Description:** User can send account deletion request to admin.

**Tags:** Users


**Responses:**

- `200` — Successful Response


---


## `/users/{request_id}`

### DELETE: Reply Account Deletion Request

**Description:** Deactivate a user account based on request. Accessible only by Admins.

**Tags:** Users


**Parameters:**

- `request_id` (path) — 

- `status` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/users/account-deletion-requests`

### GET: Get Account Deletion Request

**Description:** Get all account deletion request. Accessible only by admin.

**Tags:** Users


**Responses:**

- `200` — Successful Response


---


## `/roles/create`

### POST: Add Role

**Description:** Create a new user role. Accessible only by Admins.

**Tags:** Roles/Scopes


**Parameters:**

- `role_name` (query) — 

- `scopes` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/roles/`

### GET: Get All Roles

**Description:** Retrieve all available user roles. Accessible only by Admins.

**Tags:** Roles/Scopes


**Responses:**

- `200` — Successful Response


---


## `/roles/{role_id}`

### DELETE: Delete Role

**Description:** Delete a user role. Accessible only by Admins.

**Tags:** Roles/Scopes


**Parameters:**

- `role_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/scopes/create`

### POST: Create Scope

**Description:** Create a new scope. Accessible only to Admins.

**Tags:** Roles/Scopes


**Parameters:**

- `scope` (query) — 

- `description` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/scopes/`

### GET: Get All Scopes

**Description:** Retrieve all available scopes

**Tags:** Roles/Scopes


**Responses:**

- `200` — Successful Response


---


## `/scopes/{scope_id}`

### DELETE: Delete Scope

**Description:** Delete a scope. Accessible to admin only

**Tags:** Roles/Scopes


**Parameters:**

- `scope_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/role/{role_id}/scope/{scope_id}`

### POST: Add Scope To Role

**Description:** Scope is added to particular role. Accessible to admin only

**Tags:** Roles/Scopes


**Parameters:**

- `role_id` (path) — 

- `scope_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### DELETE: Remove Scope To Role

**Description:** Scope is removed from particular role. Accessible to admin only

**Tags:** Roles/Scopes


**Parameters:**

- `role_id` (path) — 

- `scope_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/rooms/create`

### POST: Create Room

**Description:** Create a new room with its type, price, status, amenities, capacity, and details. Admin-only access.

**Tags:** Rooms


**Parameters:**

- `amenities` (query) — 

- `room_type_id` (query) — 

- `price` (query) — 

- `status` (query) — 

- `capacity` (query) — 

- `details` (query) — 


**Request Body Example:**


**Responses:**

- `201` — Successful Response

- `422` — Validation Error


---


## `/rooms/search`

### GET: Search Rooms

**Description:** Search rooms based on attributes such as Room Type, Status, Capacity, or Price Range.

**Tags:** Rooms


**Parameters:**

- `column` (query) — Column to search (Room type, Status, Details, etc.)

- `value` (query) — Value to search for in the selected column


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/rooms/search-by-price`

### GET: Search Rooms By Price

**Description:** Filter rooms within a specific price range (min to max).

**Tags:** Rooms


**Parameters:**

- `min_price` (query) — 

- `max_price` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/rooms/{room_id}`

### GET: Get Room By Id

**Description:** Fetch a specific room's details by its unique room ID.

**Tags:** Rooms


**Parameters:**

- `room_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### PUT: Update Room

**Description:** Update an existing room's details like price, amenities, capacity, or status. Admin-only access.

**Tags:** Rooms


**Parameters:**

- `room_id` (path) — 

- `room_type_id` (query) — 

- `price` (query) — 

- `status` (query) — 

- `capacity` (query) — 

- `details` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### DELETE: Delete Room

**Description:** Delete a specific room by its ID. Admin-only access.

**Tags:** Rooms


**Parameters:**

- `room_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/rooms/`

### GET: Get All Rooms

**Description:** Retrieve all available rooms along with their type, price, amenities, and status.

**Tags:** Rooms


**Responses:**

- `200` — Successful Response


---


## `/rooms/update-image/{room_id}`

### PUT: Update Room Image

**Description:** Update room image. Delete the old one and uploads a new image. Admin-only access.

**Tags:** Rooms


**Parameters:**

- `room_id` (path) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/rooms/{room_id}/amenity/{amenity_id}`

### PUT: Add Amenity To Room

**Description:** Add Amenities to rooms. Accessible to admins only.

**Tags:** Rooms


**Parameters:**

- `room_id` (path) — 

- `amenity_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### DELETE: Remove Amenity From Room

**Description:** Remove Amenities to rooms. Accessible to admins only.

**Tags:** Rooms


**Parameters:**

- `room_id` (path) — 

- `amenity_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/room-types/create`

### POST: Add Room Type

**Description:** Add a new room type. Admin-only access.

**Tags:** Room Types


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/room-types/`

### GET: Get All Room Types

**Description:** Get a list of all available room types.

**Tags:** Room Types


**Responses:**

- `200` — Successful Response


---


## `/room-types/{room_type_id}`

### GET: Get Room Type By Id

**Description:** Retrieve details of a specific room type by its ID.

**Tags:** Room Types


**Parameters:**

- `room_type_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### PUT: Update Room Type

**Description:** Update an existing room type's details. Admin-only access.

**Tags:** Room Types


**Parameters:**

- `room_type_id` (path) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### DELETE: Delete Room Type

**Description:** Delete a specific room type by its ID. Admin-only access.

**Tags:** Room Types


**Parameters:**

- `room_type_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/amenities/create`

### POST: Create Amenity

**Description:** Add a new amenity. Admin-only access.

**Tags:** Amenities


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/amenities/`

### GET: Get All Amenity

**Description:** Fetch all available amenities offered by the hotel.

**Tags:** Amenities


**Responses:**

- `200` — Successful Response


---


## `/amenities/{amenity_id}`

### GET: Get Amenity By Id

**Description:** Get details of a specific amenity by its ID.

**Tags:** Amenities


**Parameters:**

- `amenity_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### PUT: Update Amenity

**Description:** Update an existing amenity. Admin-only access.

**Tags:** Amenities


**Parameters:**

- `amenity_id` (path) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### DELETE: Delete Amenity

**Description:** Delete a specific amenity by its ID. Admin-only access.

**Tags:** Amenities


**Parameters:**

- `amenity_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/bookings/book-room`

### POST: Book Room

**Description:** Anyone can book room. Payment should be done after booking to complete the process.

**Tags:** Bookings


**Parameters:**

- `rooms` (query) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/bookings/available-rooms`

### GET: Get Available Rooms

**Description:** Check available rooms based on check-in and check-out date

**Tags:** Bookings


**Parameters:**

- `checkin` (query) — Enter date in mentioned format YYYY-MM-DD

- `checkout` (query) — Enter date in mentioned format YYYY-MM-DD

- `number_of_rooms` (query) — 

- `number_of_people` (query) — Enter number of people in each room


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/bookings/reschedule/{booking_id}`

### PUT: Reschedule Booking

**Description:** Bookings can be rescheduled. Only the particular user can reschedule. If dates are extended, extra payment need to be done. If dates are shrinked, refund process will be done. If some rooms are available, you can cancel an rebook

**Tags:** Bookings


**Parameters:**

- `booking_id` (path) — 

- `checkin` (query) — 

- `checkout` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/bookings/cancel/{booking_id}`

### PUT: Cancel Booking

**Description:** Rooms can be cancelled fully or partially. Only that particular user can cancel. Cancelling two days before checkin can receive 80% without tax. Otherwise 60% without tax

**Tags:** Bookings


**Parameters:**

- `booking_id` (path) — 

- `rooms` (query) — Enter room id's for cancelling


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/bookings/check-in/{booking_id}`

### PUT: Mark Checkin

**Description:** Mark checkin when the guest arrives

**Tags:** Bookings


**Parameters:**

- `booking_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/bookings/check-out/{booking_id}`

### PUT: Mark Checkout

**Description:** Mark checkout when the guest leaves

**Tags:** Bookings


**Parameters:**

- `booking_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/bookings/`

### GET: Get Bookings

**Description:** User will get their bookings,Admin will get all bookings

**Tags:** Bookings


**Parameters:**

- `sort_by` (query) — 

- `sort_order` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/bookings/filter`

### GET: Filter Bookings

**Description:** Filter bookings based on status

**Tags:** Bookings


**Parameters:**

- `status` (query) — Filter by one or more statuses

- `from_date` (query) — Start date for filtering (YYYY-MM-DD)

- `to_date` (query) — End date for filtering (YYYY-MM-DD)


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/payments/pay`

### POST: Make Payment

**Description:** Make payment for bookings

**Tags:** Payments


**Parameters:**

- `booking_id` (query) — 

- `payment_mode` (query) — 

- `coupon_id` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/payments/refund`

### GET: Get All Refunds

**Description:** Get all refund transactions. Accessible only by admin.

**Tags:** Payments


**Responses:**

- `200` — Successful Response


---


## `/feedback/add/{booking_id}`

### POST: Add Feedback

**Description:** Give a feedback for after checkout

**Tags:** Feedbacks


**Parameters:**

- `booking_id` (path) — 

- `comment` (query) — 

- `rating` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/feedback/edit`

### PUT: Edit Feedback

**Description:** Edit Feedback's comment and rating

**Tags:** Feedbacks


**Parameters:**

- `booking_id` (query) — 

- `comment` (query) — 

- `rating` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/feedback/add-to-testimonial/{feedback_id}`

### PUT: Add Feedback To Testimonial

**Description:** Add Feedback to Testimonial. Accessible only to admins.

**Tags:** Feedbacks


**Parameters:**

- `feedback_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/feedback/remove-from-testimonial/{feedback_id}`

### PUT: Remove Feedback From Testimonial

**Description:** Remove Feedback from Testimonial. Accessible only to admins.

**Tags:** Feedbacks


**Parameters:**

- `feedback_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/coupons/create`

### POST: Create Coupon

**Description:** Create new coupons. Only accessible by admins.

**Tags:** Coupon/Coupon-type


**Parameters:**

- `coupon_id` (query) — 

- `coupon_type_id` (query) — 

- `description` (query) — 

- `count` (query) — 

- `expiry_date` (query) — 

- `discount_percentage` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/coupons/`

### GET: Get All Coupons

**Description:** Get all coupons.

**Tags:** Coupon/Coupon-type


**Responses:**

- `200` — Successful Response


---


## `/coupons/applicable-coupons`

### GET: Get Applicable Coupons

**Description:** Get all applicable coupons.

**Tags:** Coupon/Coupon-type


**Responses:**

- `200` — Successful Response


---


## `/coupons/{coupon_id}`

### GET: Get Coupon By Id

**Description:** Get coupon by id.

**Tags:** Coupon/Coupon-type


**Parameters:**

- `coupon_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### DELETE: Delete Coupon

**Description:** Delete coupon by id

**Tags:** Coupon/Coupon-type


**Parameters:**

- `coupon_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/coupon-type/create`

### POST: Create Coupon Type

**Description:** Create a coupon type. Accessible only by admin

**Tags:** Coupon/Coupon-type


**Parameters:**

- `coupon_type_name` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/coupon-type/`

### GET: Get All Coupons Type

**Description:** Get all coupon types

**Tags:** Coupon/Coupon-type


**Responses:**

- `200` — Successful Response


---


## `/coupon-type/{coupon_type_id}`

### GET: Get Coupon Type By Id

**Description:** Get coupon type by id. Accessible only to admin.

**Tags:** Coupon/Coupon-type


**Parameters:**

- `coupon_type_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### DELETE: Delete Coupon Type

**Description:** Delete a coupon type. Accessible only to admins.

**Tags:** Coupon/Coupon-type


**Parameters:**

- `coupon_type_id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/home`

### POST: Add Home

**Description:** Add Home content. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `title` (query) — 

- `hero_text` (query) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### GET: Retrieve Home

**Description:** Get home content. Accessible only by admin.

**Tags:** Content


**Responses:**

- `200` — Successful Response


---


## `/content/home/{id}`

### PUT: Update Home

**Description:** Update home content. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `id` (path) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/home/{id}/image`

### PUT: Update Home Image

**Description:** Update Home background image or Logo image. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `id` (path) — 

- `choice` (query) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/about`

### POST: Add About

**Description:** Add about content. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `title` (query) — 

- `content` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### GET: Retrieve About

**Description:** Get about content. Accessible only by admin.

**Tags:** Content


**Responses:**

- `200` — Successful Response


---


## `/content/about/{id}`

### PUT: Update About

**Description:** Update about content. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `id` (path) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/gallery`

### POST: Add Gallery

**Description:** Add gallery content. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `alternative_text` (query) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### GET: Retrieve Gallery

**Description:** Get gallery content. Accessible only by admin.

**Tags:** Content


**Responses:**

- `200` — Successful Response


---


## `/content/gallery/{id}`

### PUT: Update Gallery

**Description:** Update gallery content. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `id` (path) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/facility`

### POST: Add Facility

**Description:** Add facility content. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `facility_name` (query) — 

- `alternative_text` (query) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### GET: Retrieve Facility

**Description:** Get facility content. Accessible only by admin.

**Tags:** Content


**Responses:**

- `200` — Successful Response


---


## `/content/facility/{id}`

### PUT: Update Facility

**Description:** Update facility content. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `id` (path) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/contact`

### POST: Add Contact

**Description:** Add contact content. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `email_id` (query) — 

- `mobile_number` (query) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---

### GET: Retrieve Contact

**Description:** Get contact content. Accessible only by admin.

**Tags:** Content


**Responses:**

- `200` — Successful Response


---


## `/content/contact/{id}`

### PUT: Update Contact

**Description:** Update contact content. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `id` (path) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/contact/{id}/add-social-media-links/`

### PUT: Add Social Media Link

**Description:** Add Social Media Links to Contact. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `id` (path) — 

- `name` (query) — 

- `link` (query) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/contact/{id}/remove-social-media-links/`

### PUT: Remove Social Media Link

**Description:** Remove Social Media Links from Contact. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `id` (path) — 

- `name` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/contact/{id}/update-social-media-links/`

### PUT: Update Social Media Link

**Description:** Update Social Media Links in Contact. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `id` (path) — 

- `name` (query) — 

- `link` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/terms-and-conditons`

### POST: Add Terms And Conditions

**Description:** Add terms and conditions. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `term` (query) — 

- `condition` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/terms-and-conditons/{id}`

### PUT: Update Terms And Conditions

**Description:** Update terms and conditions. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `id` (path) — 

- `term` (query) — 

- `condition` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/terms-and-conditions/{id}`

### DELETE: Remove Terms And Conditions

**Description:** Remove terms and conditions. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `id` (path) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/terms-and-conditions/`

### GET: Get Terms And Conditions

**Description:** Get all terms and conditions. Anyone can view it

**Tags:** Content


**Responses:**

- `200` — Successful Response


---


## `/content/cancellation-policy`

### POST: Add Cancellation Policy

**Description:** Add cancellation policy. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `days_before` (query) — 

- `percentage` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/cancellation-policy/{id}`

### PUT: Update Cancellation Policy

**Description:** Update cancellation policy. Accessible only by admin.

**Tags:** Content


**Parameters:**

- `id` (path) — 

- `days_before` (query) — 

- `percentage` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/content/cancellation-policiy/`

### GET: Get Cancellation Policies

**Description:** Get all cancellation policies. Anyone can view it

**Tags:** Content


**Responses:**

- `200` — Successful Response


---


## `/backup`

### POST: Create Backup

**Description:** Create a backup of needed tables. Accessible only by admin.

**Tags:** Backup/Restore


**Parameters:**

- `tables_list` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/restore`

### POST: Create Restore

**Description:** Create a restore backup of needed tables. Accessible only by admin.

**Tags:** Backup/Restore


**Parameters:**

- `tables_list` (query) — 


**Request Body Example:**


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/backup-restore`

### GET: Get Backup Restore

**Description:** Get backup and restore logs. Accessible only by admin.

**Tags:** Backup/Restore


**Responses:**

- `200` — Successful Response


---


## `/reports/users`

### GET: Download Users Report

**Description:** Generate and download user data as PDF

**Tags:** Reports


**Parameters:**

- `status` (query) — 

- `from_date` (query) — 

- `to_date` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/reports/bookings`

### GET: Download Bookings Report

**Description:** Generate and download booking data as PDF

**Tags:** Reports


**Parameters:**

- `status` (query) — 

- `from_date` (query) — 

- `to_date` (query) — 


**Responses:**

- `200` — Successful Response

- `422` — Validation Error


---


## `/dashboard/`

### GET: Dashboard

**Description:** 

**Tags:** Dashboard


**Responses:**

- `200` — Successful Response


---


## `/`

### GET: Welcome

**Description:** 

**Tags:** 


**Responses:**

- `200` — Successful Response


---


## `/refresh`

### POST: Refresh Access Token

**Description:** Generate new access token using refresh token

**Tags:** 


**Responses:**

- `200` — Successful Response


---
