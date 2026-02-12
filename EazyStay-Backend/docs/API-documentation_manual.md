1. Signup

POST
/users/signup

Request body:
{
  "name": "Santhiya",
  "email": "santhiyasm15@gmail.com",
  "date_of_birth": "2004-12-15",
  "mobile_number": "7502305712",
  "password":"Santhiya@15"
}

Response body:
{
  "name": "Santhiya",
  "email": "santhiyasm15@gmail.com",
  "date_of_birth": "2004-12-15",
  "mobile_number": "7502305712",
  "id": 1,
  "role_id": 1,
  "status": "logout",
  "created_at": "2025-11-11T21:25:53.183651+05:30",
  "updated_at": "2025-11-11T21:25:53.183651+05:30"
}

2. Create User

POST
/users/create-user

Request body:
{
  "name": "Saranya",
  "email": "santhiyasm04@gmail.com",
  "date_of_birth": "2002-02-15",
  "mobile_number": "9994110162",
  "role_id": 2,
  "Password":"Saranya@15"
}

Response body:
{
  "name": "Saranya",
  "email": "santhiyasm04@gmail.com",
  "date_of_birth": "2002-02-15",
  "mobile_number": "9994110162",
  "id": 2,
  "role_id": 1,
  "status": "logout",
  "created_at": "2025-11-11T21:34:47.711386+05:30",
  "updated_at": "2025-11-11T21:34:47.711386+05:30"
}

3.Get all users

GET
/users/

Request body:
-

Response body:
[
  {
    "name": "Santhiya",
    "email": "santhiyasm15@gmail.com",
    "date_of_birth": "2004-12-15",
    "mobile_number": "7502305712",
    "id": 1,
    "role_id": 2,
    "status": "login",
    "created_at": "2025-11-11T21:25:53.183651+05:30",
    "updated_at": "2025-11-11T21:34:39.777613+05:30"
  },
  {
    "name": "Saranya",
    "email": "santhiyasm04@gmail.com",
    "date_of_birth": "2002-02-15",
    "mobile_number": "9994110162",
    "id": 2,
    "role_id": 1,
    "status": "logout",
    "created_at": "2025-11-11T21:34:47.711386+05:30",
    "updated_at": "2025-11-11T21:34:47.711386+05:30"
  }
]

4. Search users

GET
/users/search

Request body:
{
    "column":"status",
    "value":"login"
}

Response body:
[
  {
    "id": 1,
    "date_of_birth": "2004-12-15T00:00:00+05:30",
    "password": "$argon2id$v=19$m=65536,t=3,p=4$qXXunZOyFgLgvFdqjfF+jw$pztWuk2EzQjhCEzECdWMGkk93rDQI5EVZnBxfcGnHf4",
    "updated_at": "2025-11-11T21:34:39.777613+05:30",
    "status": "login",
    "name": "Santhiya",
    "email": "santhiyasm15@gmail.com",
    "mobile_number": "7502305712",
    "created_at": "2025-11-11T21:25:53.183651+05:30",
    "role_id": 2
  }
]

5. Get profile

GET
/users/profile

Request body:
-

Response body:
{
  "name": "Santhiya",
  "email": "santhiyasm15@gmail.com",
  "date_of_birth": "2004-12-15",
  "mobile_number": "7502305712",
  "id": 1,
  "role_id": 2,
  "status": "login",
  "created_at": "2025-11-11T21:25:53.183651+05:30",
  "updated_at": "2025-11-11T21:34:39.777613+05:30"
}

6. Login

POST
/users/login

Request body:
{
    "email":"santhiyasm15@gmail.com",
    "password":"Santhiya@15"
}

Request body:
{
  "message": "Login successful",
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJzYW50aGl5YXNtMTVAZ21haWwuY29tIiwiaWQiOjEsInJvbGVfaWQiOjIsImV4cCI6MTc2Mjg3ODQ4OSwidHlwZSI6ImFjY2VzcyIsInNjb3BlcyI6WyJhZG1pbjpmdWxsIl0sImp0aSI6ImRlNGFkNzJhLWEzMzAtNDBlMC05NGJjLTgwMTM5NTQ5NzIyNSJ9._wkB_hPRDw53fXvyn3BlnsA_mVFW9S9OFbZ_-QlgGgs",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJzYW50aGl5YXNtMTVAZ21haWwuY29tIiwiaWQiOjEsInJvbGVfaWQiOjIsImV4cCI6MTc2MzQ4MjM4OSwidHlwZSI6InJlZnJlc2giLCJqdGkiOiI5N2I2MDFiYS1iMDM2LTRiMjMtODQ4Mi03ZWNmM2VmNDFhMmIifQ._MDiLPTqHTYr6JhitFKc6Gc6wqFEwqw0HVERtRli-Qc",
  "token_type": "bearer"
}

7. Logout

POST
/users/logout

Request body:
-

Response body:
{
  "message": "User logged out successfully"
}

8. Reset password

PUT
/users/reset-password

Request body:
{
    "email":"santhiyasm04@gmail.com",
    "password":"Saranya@123"
}

Response body:
{
  "message": "Password changed successfully"
}

9. Update user

PUT
/users/update-profile

Request body:
{
  "name": null,
  "email": null,
  "date_of_birth": null,
  "mobile_number": "8456435332"
}

Response body:
{
  "name": "Santhiya",
  "email": "santhiyasm15@gmail.com",
  "date_of_birth": "2004-12-15",
  "mobile_number": "8456435332",
  "id": 1,
  "role_id": 2,
  "status": "login",
  "created_at": "2025-11-11T21:25:53.183651+05:30",
  "updated_at": "2025-11-11T21:47:17.052771+05:30"
}

10. Account Deletion Request

POST
/users/account-deletion-request

Request body:
-

Response body:
{
  "requested_at": "2025-11-11T21:49:31.534515+05:30",
  "id": 1,
  "status": "Pending",
  "user_id": 2,
  "replied_at": "2025-11-11T21:49:31.534515+05:30"
}

11. Reply Account Deletion Request

DELETE
/users/{request_id}

Request body:
{
    "request_id":1,
    "status":"Accept"
}

Response body:
{
  "requested_at": "2025-11-11T21:49:31.534515+05:30",
  "id": 1,
  "status": "Accept",
  "user_id": 2,
  "replied_at": "2025-11-11T21:51:20.701190+05:30"
}

12. Get Account Deletion Request

GET
/users/account-deletion-requests

Request body:
-

Response body:
[
  {
    "requested_at": "2025-11-11T21:49:31.534515+05:30",
    "id": 1,
    "status": "Accept",
    "user_id": 2,
    "replied_at": "2025-11-11T21:51:20.701190+05:30"
  }
]

13. Add Role

POST
/roles/create

Request body:
{
    "role_name":"user",
    "scopes":[2,3,4]
}

Response body:
{
  "role_name": "user",
  "id": 1,
  "created_at": "2025-11-11T22:11:47.705218+05:30"
}

14. Get all roles

GET
/roles/

Request body:
-

Response body:
[
  {
    "role_name": "user",
    "id": 1,
    "created_at": "2025-11-11T22:29:50.221011+05:30"
  },
  {
    "role_name": "admin",
    "id": 2,
    "created_at": "2025-11-11T22:30:19.996486+05:30"
  }
]

15. Delete role

DELETE
/roles/{role_id}

Request body:
{
    "role_id":2
}

Response body:
{
  "message": "User role deleted successfully"
}

16. Create Scope

POST
/scopes/create

Request body:
{
  "scope": "admin:full",
  "description": "Admin has access to all resources"
}

Response body:
{
  "scope": "admin:full",
  "description": "Admin has access to all resources",
  "id": 1,
  "created_at": "2025-11-11T22:09:17.942104+05:30"
}

17. Get all scopes

GET
/scopes

Request body:
-

Response body:
[
  {
    "scope": "admin:full",
    "description": "Admin has access to all resources",
    "id": 1,
    "created_at": "2025-11-11T22:27:21.682910+05:30"
  },
  {
    "scope": "users:read",
    "description": "Read access to user resource",
    "id": 2,
    "created_at": "2025-11-11T22:27:48.016114+05:30"
  },
  {
    "scope": "payment:write",
    "description": "Write access to payment resource",
    "id": 3,
    "created_at": "2025-11-11T22:28:28.273097+05:30"
  },
  {
    "scope": "bookings:write",
    "description": "Write access to bookings resource",
    "id": 4,
    "created_at": "2025-11-11T22:28:44.999671+05:30"
  },
  {
    "scope": "feedback:write",
    "description": "Write access to feedback resource",
    "id": 5,
    "created_at": "2025-11-11T22:29:03.500160+05:30"
  }
]

18. Delete scope

DELETE
/scopes/{scope_id}

Request body:
{
    "scope_id":5
}

Response body:
{
  "message": "Scope deleted successfully"
}

19. Add scope to role

POST
/role/{role_id}/scope/{scope_id}

Request body:
{
    "role_id":1,
    "scope_id":5
}

Response body:
{
  "scope_id": 5,
  "role_id": 1
}

20. Remove scope from role

DELETE
/role/{role_id}/scope/{scope_id}

Request body:
{
    "role_id":1,
    "scope_id":5
}

Response body:
{
  "message": "Scope 4 for this role 1 is deleted successfully"
}

21. Create room

POST
/rooms/create

Request body:
{
  "room_type_id": 1,
  "price": 2500,
  "status": "Available",
  "capacity": 2,
  "details": "City view",
  "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/rooms/room_1.jpg"
  "amenities":[1,2]
}

Response body:
{
  "room_type_id": 1,
  "price": 2500,
  "status": "Available",
  "capacity": 2,
  "details": "City view",
  "id": 1,
  "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/rooms/room_1.jpg",
  "created_at": "2025-11-11T23:13:07.843936+05:30",
  "updated_at": "2025-11-11T23:13:07.843936+05:30"
}

22. Search rooms

GET
/rooms/search

Request body:
{
    "column":"room_type",
    "value":"deluxe"
}

Response body:
[
  {
    "room_type_id": 1,
    "price": 2500,
    "status": "Available",
    "capacity": 2,
    "details": "City view",
    "id": 1,
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/rooms/room_1.jpg",
    "created_at": "2025-11-11T23:13:07.843936+05:30",
    "updated_at": "2025-11-11T23:13:07.843936+05:30"
  }
]

23. Search rooms by price

GET
/rooms/search-by-price

Request-body:
{
    "min_price":2000,
    "max_price":3000
}

Response body:
[
  {
    "room_type_id": 1,
    "price": 2500,
    "status": "Available",
    "capacity": 2,
    "details": "City view",
    "id": 1,
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/rooms/room_1.jpg",
    "created_at": "2025-11-11T23:13:07.843936+05:30",
    "updated_at": "2025-11-11T23:13:07.843936+05:30"
  }
]

24. Get room by id

GET
/rooms/{room_id}

Request body:
{
    "room_id":1
}

Response body:
{
  "room_type_id": 1,
  "price": 2500,
  "status": "Available",
  "capacity": 2,
  "details": "City view",
  "id": 1,
  "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/rooms/room_1.jpg",
  "created_at": "2025-11-11T23:13:07.843936+05:30",
  "updated_at": "2025-11-11T23:13:07.843936+05:30"
}

25. Update room

PUT
/rooms/{room_id}

Request body:
{
  "room_id": 1,  
  "room_type_id": null,
  "price": null,
  "status": "Maintenance",
  "capacity": null,
  "details": null
}

Response body:
{
  "room_type_id": 1,
  "price": 2500,
  "status": "Maintenance",
  "capacity": 2,
  "details": "City view",
  "id": 1,
  "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/rooms/room_1.jpg",
  "created_at": "2025-11-11T23:13:07.843936+05:30",
  "updated_at": "2025-11-11T23:23:16.261351+05:30"
}

26. Delete room

DELETE
/rooms/{room_id}

Request body:
{
    "room_id":1
}

Response body:
{
    "detail":"Room deleted successfully"
}

27. Get all rooms

GET
/rooms/

Request body:
-

Response body:
[
  {
    "room_type_id": 2,
    "price": 3500,
    "status": "Available",
    "capacity": 3,
    "details": "Room with Balcony",
    "id": 2,
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/rooms/suite1.jpg",
    "created_at": "2025-11-11T23:16:00.262742+05:30",
    "updated_at": "2025-11-11T23:16:00.262742+05:30"
  },
  {
    "room_type_id": 3,
    "price": 4500,
    "status": "Available",
    "capacity": 5,
    "details": "Spacious room",
    "id": 3,
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/rooms/family1.jpg",
    "created_at": "2025-11-11T23:16:29.714520+05:30",
    "updated_at": "2025-11-11T23:16:29.714520+05:30"
  },
  {
    "room_type_id": 1,
    "price": 2500,
    "status": "Maintenance",
    "capacity": 2,
    "details": "City view",
    "id": 1,
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/rooms/room_1.jpg",
    "created_at": "2025-11-11T23:13:07.843936+05:30",
    "updated_at": "2025-11-11T23:23:16.261351+05:30"
  }
]

28. Update room image

PUT
/rooms/update-image/{room_id}

Request body:
{
    "room_id":1,
    "new_image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/rooms/deluxe1.jpg"
}

Response body:
{
  "message": "Image updated successfully",
  "new_image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/rooms/deluxe1.jpg"
}

29. Add amenity to room

POST
/room/{room_id}/amenity/{amenity_id}

Request body:
{
    "room_id":1,
    "amenity_id":1
}

Response body:
{
  "message": "Room 1 with Amenity 1 is added successfully."
}

30. Remove amenity from room

DELETE
/room/{room_id}/amenity/{amenity_id}

Request body:
{
    "room_id":1,
    "amenity_id":1
}

Response body:
{
  "message": "Room 1 with Amenity 1 is deleted successfully."
}

31. Add room type

POST
/room-types/create

Request body:
{
  "type_name": "Deluxe",
  "description": "Comfortable bed with queen room"
}

Response body:
{
  "type_name": "Deluxe",
  "description": "Comfortable bed with queen room",
  "id": 1,
  "created_at": "2025-11-11T22:54:33.499324+05:30",
  "updated_at": "2025-11-11T22:54:33.499324+05:30"
}

32. Get all room types

GET
/room-types/

Request body:
-

Response body:
[
  {
    "type_name": "Deluxe",
    "description": "Comfortable bed with queen room",
    "id": 1,
    "created_at": "2025-11-11T22:54:33.499324+05:30",
    "updated_at": "2025-11-11T22:54:33.499324+05:30"
  },
  {
    "type_name": "Suite",
    "description": "Standard large rooms",
    "id": 2,
    "created_at": "2025-11-11T22:55:49.402983+05:30",
    "updated_at": "2025-11-11T22:55:49.402983+05:30"
  },
  {
    "type_name": "Family",
    "description": "Spacious room with king size bed",
    "id": 3,
    "created_at": "2025-11-11T22:56:17.036911+05:30",
    "updated_at": "2025-11-11T22:56:17.036911+05:30"
  }
]

33. Get room type by id

GET
/room-types/{room_type_id}

Request body:
{
  "room_type_id": 1
}

Response body:
{
  "type_name": "Deluxe",
  "description": "Comfortable bed with queen room",
  "id": 1,
  "created_at": "2025-11-11T22:54:33.499324+05:30",
  "updated_at": "2025-11-11T22:54:33.499324+05:30"
}

34. Update room type

PUT
/room-types/{room_type_id}

Request body:
{
    "room_type_id": 1,
    "type_name": null,
    "description": "Comfortable bed with queen room"
}

Response body:
{
  "type_name": "Deluxe",
  "description": "Comfortable room with queen bed",
  "id": 1,
  "created_at": "2025-11-11T22:54:33.499324+05:30",
  "updated_at": "2025-11-11T23:00:20.268304+05:30"
}

35. Delete room type

DELETE
/room-types/{room_type_id}

Request body:
{
  "room_type_id": 3
}

Response body:
{
  "message": "Room Type deleted successfully"
}

36. Create amenity

POST
/amenities/create

Request body:
{
  "name": "wi-fi",
  "description": "High speed internet"
}

Response body:
{
  "name": "wi-fi",
  "description": "High speed internet",
  "id": 1,
  "created_at": "2025-11-11T23:03:35.359521+05:30",
  "updated_at": "2025-11-11T23:03:35.359521+05:30"
}

37. Get all amenity

GET
/amenities/

Request body:
-

Response body:
[
  {
    "name": "wi-fi",
    "description": "High speed internet",
    "id": 1,
    "created_at": "2025-11-11T23:03:35.359521+05:30",
    "updated_at": "2025-11-11T23:03:35.359521+05:30"
  },
  {
    "name": "working desk",
    "description": "Comfortable space for working",
    "id": 2,
    "created_at": "2025-11-11T23:05:02.786545+05:30",
    "updated_at": "2025-11-11T23:05:02.786545+05:30"
  }
]

38. Get amenity by id

GET
/amenities/{amenity_id}

Request body:
{
    "amenity_id":1
}

Response body:
{
  "name": "wi-fi",
  "description": "High speed internet",
  "id": 1,
  "created_at": "2025-11-11T23:03:35.359521+05:30",
  "updated_at": "2025-11-11T23:03:35.359521+05:30"
}

39. Upadate amenity

PUT
/amenities/{amenity_id}

Request body:
{
    "amenity_id": 2,
    "name": null,
    "description": "Comfortable working table with charge ports"
}

Response body:
{
  "name": "working desk",
  "description": "Comfortable working table with charge ports",
  "id": 2,
  "created_at": "2025-11-11T23:05:02.786545+05:30",
  "updated_at": "2025-11-11T23:07:39.759315+05:30"
}

40. Delete amenity

DELETE
/amenities/{amenity_id}

Request body:
{
    "amenity_id": 1
}

Response body:
{
  "message": "Amenity deleted successfully"
}

41. Book room

POST
/bookings/book-room

Request body:
{
  "checkin": "2025-11-15",
  "checkout": "2025-11-17",
  "rooms": [
    1,
    2
  ]
}

Response body:
{
  "id": 1,
  "user_id": 2,
  "checkin": "2025-11-15",
  "checkout": "2025-11-17",
  "rooms": [
    1,
    2
  ],
  "price": 228000,
  "status": "Upcoming",
  "booked_at": "2025-11-11T23:40:48.594997+05:30",
  "updated_at": "2025-11-11T23:40:48.594997+05:30"
}

42. Get available rooms

GET
/bookings/availble-rooms

Request body:
{
    "checkin":2025-11-15,
    "checkout":2025-11-17,
    "number_of_rooms":1,
    "number_of_people":1
}

Response body:
[
  {
    "room_id": 2,
    "type_name": "Suite",
    "price": 3500,
    "capacity": 3,
    "amenities": [
      "working desk",
      "wi-fi"
    ],
    "details": "Room with Balcony",
    "status": "Available"
  },
  {
    "room_id": 3,
    "type_name": "Family",
    "price": 4500,
    "capacity": 5,
    "amenities": [
      "working desk",
      "wi-fi"
    ],
    "details": "Spacious room",
    "status": "Available"
  },
  {
    "room_id": 1,
    "type_name": "Deluxe",
    "price": 2500,
    "capacity": 2,
    "amenities": [
      "working desk",
      "wi-fi"
    ],
    "details": "City view",
    "status": "Available"
  }
]

43. Reschedule booking

PUT
/bookings/reschedule/{booking_id}

Request body:
{
    "booking_id":1,
    "checkin":2025-11-18,
    "checkout":2025-11-20
}

Response body:
{
  "id": 1,
  "checkin": "2025-11-18",
  "checkout": "2025-11-20",
  "status": "Rescheduled",
  "rooms": [
    2,
    1
  ]
}

44. Cancel booking

PUT
/bookings/cancel/{booking_id}

Request body:
{
    "booking_id":1,
    "rooms":[2]
}

Response body:
{
  "id": 1,
  "checkin": "2025-11-18T00:00:00+05:30",
  "checkout": "2025-11-20T00:00:00+05:30",
  "booked_rooms": [
    1
  ],
  "cancelled_rooms": [
    2
  ],
  "refund": 2500
}

45. Mark checkin

PUT
/bookings/check-in/{booking_id}

Request body:
{
    "booking_id":1
}

Response body:
{
  "booking_id": 1,
  "status": "Ongoing"
}

46. Mark checkout

PUT
/bookings/check-out/{booking_id}

Request body:
{
    "booking_id":1
}

Response body:
{
  "booking_id": 1,
  "status": "Completed"
}

47. Get bookings

GET
/bookings/

Request body:
{
    "sort_by":"date",
    "sort_order":"Ascending"
}

Response body:
[
  {
    "id": 1,
    "user_id": 2,
    "checkin": "2025-11-18T00:00:00+05:30",
    "checkout": "2025-11-20T00:00:00+05:30",
    "rooms": [
      1
    ],
    "status": "Ongoing",
    "booked_at": "2025-11-11T23:40:48.594997+05:30",
    "updated_at": "2025-11-11T23:52:00.003794+05:30"
  }
]

48. Filter bookings

GET
/bookings/filter

Request body:
{
    "status":["Ongoing","Completed"],
    from_date:null,
    to_date:null
}

Response body:
[
  {
    "id": 1,
    "user_id": 2,
    "checkin": "2025-11-18T00:00:00+05:30",
    "checkout": "2025-11-20T00:00:00+05:30",
    "rooms": [
      1
    ],
    "status": "Ongoing",
    "booked_at": "2025-11-11T23:40:48.594997+05:30",
    "updated_at": "2025-11-11T23:52:00.003794+05:30"
  }
]

49. Make payment

POST
/payments/make-payment

Request body:
{
  "booking_id": 1,
  "payment_mode": "UPI",
  "coupon_id": null
}

Response body:
{
  "booking_id": 1,
  "payment_mode": "UPI",
  "coupon_id": null,
  "id": "2c2cae0f-4a27-4578-8782-64fa9344443c",
  "status": "Completed",
  "paid_at": "2025-11-11T23:43:02.061270+05:30"
}

50. Get all refunds

GET
/payments/refund

Request body:
-

Response body:
[
  {
    "id": "a4537874-b037-4dcd-b781-e900d36145a4",
    "booking_id": 1,
    "amount": 2500,
    "refund_at": "2025-11-11T23:49:14.661615+05:30"
  }
]

51. Add feedback

POST
/feedback/add/{booking_id}

Request body:
{
  "booking_id": 1,
  "comment": "nice",
  "rating": 4
}

Response body:
{
  "booking_id": 1,
  "comment": "nice",
  "rating": 4,
  "id": 1,
  "created_at": "2025-11-12T00:01:09.827358+05:30",
  "updated_at": "2025-11-12T00:01:09.827358+05:30"
}

52. Edit feedback

PUT
/feedback/edit/{booking_id}

Request body:
{
  "booking_id": 1,
  "comment": "nice place & good ambience",
  "rating": null
}

Response body:
{
  "booking_id": 1,
  "comment": "nice place & good ambience",
  "rating": 4,
  "id": 1,
  "created_at": "2025-11-12T00:01:09.827358+05:30",
  "updated_at": "2025-11-12T00:02:26.963347+05:30"
}

53. Add feedback to testimonial

PUT
/feedback/add-to-testimonial/{feedback_id}

Request body:
{
  "feedback_id": 1
}

Response body:
{
  "message": "Feedback added to testimonial"
}

54. Remove feedback from testimonial

PUT
/feedback/remove-from-testimonial/{feedback_id}

Request body:
{
  "feedback_id": 1
}

Response body:
{
  "message": "Feedback removed from testimonial"
}

55. Create coupon

POST
/create/coupon

Request body:
{
  "coupon_id": "WELCOME25",
  "coupon_type_id": 2,
  "description": "First time booking",
  "count": 50,
  "expiry_date": "2025-12-31",
  "discount_percentage": 25
}

Response_body:
{
  "coupon_id": "WELCOME25",
  "coupon_type_id": 2,
  "description": "First time booking",
  "count": 50,
  "expiry_date": "2025-12-31",
  "discount_percentage": 25,
  "created_at": "2025-11-12T00:00:00"
}

56. Get all coupons

GET
/coupons/

Request body:
-

Response body:
[
  {
    "coupon_id": "WELCOME25",
    "coupon_type_id": 2,
    "description": "First time booking",
    "count": 50,
    "expiry_date": "2025-12-31",
    "discount_percentage": 25,
    "created_at": "2025-11-12T00:00:00"
  }
]

57. Get applicable coupons:

GET
/coupons/applicable-coupons

Request body:
-

Response body:
[
  {
    "coupon_id": "WELCOME25",
    "coupon_type_id": 2,
    "description": "First time booking",
    "count": 50,
    "expiry_date": "2025-12-31",
    "discount_percentage": 25,
    "created_at": "2025-11-12T00:00:00"
  }
]

58. Get coupon by id

GET
/coupons/{coupon_id}

Request body:
{
  "coupon_id": "WELCOME25"
}

Response body:
{
  "coupon_id": "WELCOME25",
  "coupon_type_id": 2,
  "description": "First time booking",
  "count": 50,
  "expiry_date": "2025-12-31",
  "discount_percentage": 25,
  "created_at": "2025-11-12T00:00:00"
}

59. Delete Coupon

DELETE
/coupons/{coupon_id}

Request body:
{
  "coupon_id": "WELCOME25"
}

Response body:
{
  "message": "Coupon deleted successfully"
}

60. Create coupon type

POST
/coupon-type/create

Request body:
{
  "coupon_type_name": "First time user"
}

Response body:
{
  "coupon_type_name": "First time user",
  "id": 1,
  "created_at": "2025-11-12T00:00:00"
}

61. Get all coupon types

GET
/coupon-types/

Request body:
-

Response body:
[
  {
    "coupon_type_name": "First time user",
    "id": 1,
    "created_at": "2025-11-12T00:00:00"
  }
]

62. Get coupon-type by id

GET
/coupon-types/{coupon_type_id}

Request body:
{
  "coupon_type_id": 1
}

Response body:
{
  "coupon_type_name": "First time user",
  "id": 1,
  "created_at": "2025-11-12T00:00:00"
}

63. Delete coupon type

DELETE
/coupon/{coupon_type_id}

Request body:
{
  "coupon_type_id": 1
}

Response body:
{
  "message": "Coupon Type deleted successfully"
}

64. Add home

POST
/content/home

Request body:
{
  "title":"EazyStay",
  "hero_text": "Stay where comfort meets convenience",
  "background_image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/home/bg.jpg",
  "logo_image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/home/logo.png"
}

Response body:
{
  "id": "6914af889516cb21d4496953",
  "hero_text": "Stay where comfort meets convenience",
  "background_image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/home/bg.jpg",
  "logo_image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/home/logo.png",
  "created_at": "2025-11-12T16:02:16.108000",
  "updated_at": "2025-11-12T16:02:16.108000"
}

65. Retrieve home

GET
/content/home

Request body:
-

Response body:
{
  "id": "6914af889516cb21d4496953",
  "hero_text": "Stay where comfort meets convenience",
  "background_image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/home/bg.jpg",
  "logo_image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/home/logo.png",
  "created_at": "2025-11-12T16:02:16.108000",
  "updated_at": "2025-11-12T16:02:16.108000"
}

66. Update home

PUT
/content/home/{id}

Request body:
{
  "id": "6914af889516cb21d4496953",
  "hero_text": "Stay where comfort meet convenience"
}

Response body:
{
  "id": "6914af889516cb21d4496953",
  "hero_text": "Stay where comfort meet convenience",
  "background_image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/home/bg.jpg",
  "logo_image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/home/logo.png",
  "created_at": "2025-11-12T16:02:16.108000",
  "updated_at": "2025-11-12T16:04:16.108000"
}

67. Update home image:

PUT
/content/home/{id}/image

Request body:
{
  "id": "6914af889516cb21d4496953",
  "choice": "Background",
  "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/home/bg.jpg"
}

Response body:
{
  "id": "6914af889516cb21d4496953",
  "hero_text": "Stay where comfort meets convenience",
  "background_image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/home/bg.jpg",
  "logo_image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/home/logo.png",
  "created_at": "2025-11-12T16:02:16.108000",
  "updated_at": "2025-11-12T16:07:16.108000"
}

68. Add about

POST
/content/about

Request body:
{
    "title": "About us",
    "content": "EazyStay"
}

Response body:
{
    "title": "About us",
    "content": "EazyStay",
    "id": "6914b113a5ac7e6bbe487040",
    "created_at": "2025-11-12T16:08:51.415000",
    "updated_at": "2025-11-12T16:08:03.843000"
}

69. Retrieve about

GET
/content/about

Request body:
-

Response body:
[
  {
    "title": "About us",
    "content": "EazyStay",
    "id": "6914b113a5ac7e6bbe487040",
    "created_at": "2025-11-12T16:08:51.415000",
    "updated_at": "2025-11-12T16:17:03.843000"
  }
]

70. Update about

PUT
/content/about/{id}

Request body:
{
    "id": "6914b113a5ac7e6bbe487040",
    "title": "About us",
    "content": "About the hotel"
}

Response body:
{
    "id": "6914b113a5ac7e6bbe487040",
    "title": "About us",
    "content": "About the hotel",
    "created_at": "2025-11-12T16:08:51.415000",
    "updated_at": "2025-11-12T16:17:03.843000"
}

71. Add Gallery

POST
/content/gallery

Request body:
{
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/gallery/gallery1.jfif",
    "alternative_text": "gallery1"
}

Response body:
[
  {
    "id": "6914b3c8ca937e73c608eadb",
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/gallery/gallery1.jfif",
    "alternative_text": "gallery1",
    "created_at": "2025-11-12T16:20:24.526000",
    "updated_at": "2025-11-12T16:20:24.526000"
  }
]

72. Retrieve Gallery

GET
/content/gallery

Request body:
-

Response body:
[
  {
    "id": "6914b3c8ca937e73c608eadb",
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/gallery/gallery1.jfif",
    "alternative_text": "gallery1",
    "created_at": "2025-11-12T16:20:24.526000",
    "updated_at": "2025-11-12T16:20:24.526000"
  }
]

73. Update gallery

PUT
/content/gallery/{id}

Request body:
{
    "id": "6914b3c8ca937e73c608eadb",
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/gallery/gallery1.jfif"
}

Response body:
{
    "id": "6914b3c8ca937e73c608eadb",
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/gallery/gallery1.jfif",
    "alternative_text": "gallery1",
    "created_at": "2025-11-12T16:20:24.526000",
    "updated_at": "2025-11-12T16:22:24.526000"
}

74. Add facility

POST
/content/facility

Request body:
{
    "facility_name": "wi-fi",
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/facility/wifi.jpg",
    "alternative_text": "High speed"
}

Response body:
{
    "id": "6914b3feca937e73c608eadd",
    "facility_name": "wi-fi",
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/facility/wifi.jpg",
    "alternative_text": "High speed",
    "created_at": "2025-11-12T16:21:18.139000",
    "updated_at": "2025-11-12T16:21:18.139000"
}

75. Retrieve facility

GET
/content/facility

Request body:
-

Response body:
[
  {
    "id": "6914b3feca937e73c608eadd",
    "facility_name": "wi-fi",
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/facility/wifi.jpg",
    "alternative_text": "High speed",
    "created_at": "2025-11-12T16:21:18.139000",
    "updated_at": "2025-11-12T16:21:18.139000"
  }
]

76. Update facility

PUT
/content/facility/{id}

Request body:
{
    "id": "6914b3feca937e73c608eadd",
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/facility/wifi.jpg"
}

Response body:
{
    "id": "6914b3feca937e73c608eadd",
    "facility_name": "wi-fi",
    "image_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/facility/wifi.jpg",
    "alternative_text": "High speed",
    "created_at": "2025-11-12T16:21:18.139000",
    "updated_at": "2025-11-12T16:24:18.139000"
}

77. Add contact

POST
/content/contact

Request body:
{
  "email_id": "eazystay@example.com",
  "mobile_number": "9876543210",
  "address": {
    "door_number": "1A",
    "street_name": "Main street",
    "village": "R.S puram",
    "city": "Coimbatore",
    "pincode": "641031",
    "state": "Tamilnadu",
    "country": "India"
  }
}

Response body:
{
  "id": "6914b472ca937e73c608eadf",
  "email_id": "eazystay@example.com",
  "mobile_number": "9876543210",
  "address": {
    "door_number": "1A",
    "street_name": "Main street",
    "village": "R.S puram",
    "city": "Coimbatore",
    "pincode": "641031",
    "state": "Tamilnadu",
    "country": "India"
  },
  "created_at": "2025-11-12T16:25:58.832000",
  "updated_at": "2025-11-12T16:30:37.085000"
}

78. Retrieve Contact

GET
/content/contact

Request body:
- 

Response body:
{
  "id": "6914b472ca937e73c608eadf",
  "email_id": "eazystay@example.com",
  "mobile_number": "9876543210",
  "address": {
    "door_number": "1A",
    "street_name": "Main street",
    "village": "R.S puram",
    "city": "Coimbatore",
    "pincode": "641031",
    "state": "Tamilnadu",
    "country": "India"
  },
  "social_media_links": [
    {
      "name": "instagram",
      "icon_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/social_media/insta_icon.jpg",
      "link": "www.instagram.com"
    }
  ],
  "created_at": "2025-11-12T16:25:58.832000",
  "updated_at": "2025-11-12T16:30:37.085000"
}

79. Update contact

PUT
/content/contact/{id}

Request body:
{
  "id": "6914b472ca937e73c608eadf",
  "email_id": "eazystay@gmail.com"
}

Response body:
{
  "id": "6914b472ca937e73c608eadf",
  "email_id": "eazystay@gmail.com",
  "mobile_number": "9876543210",
  "address": {
    "door_number": "1A",
    "street_name": "Main street",
    "village": "R.S puram",
    "city": "Coimbatore",
    "pincode": "641031",
    "state": "Tamilnadu",
    "country": "India"
  },
  "social_media_links": [
    {
      "name": "instagram",
      "icon_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/social_media/insta_icon.jpg",
      "link": "www.instagram.com"
    }
  ],
  "created_at": "2025-11-12T16:25:58.832000",
  "updated_at": "2025-11-12T16:30:37.085000"
}

80. Add social media link

PUT
/content/contact/{id}/add-social-media-link

Request body:
{
  "id": "6914b472ca937e73c608eadf"
  "name": "instagram",
  "icon_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/social_media/insta_icon.jpg"
}

Response body:
{
  "id": "6914b472ca937e73c608eadf",
  "email_id": "eazystay@example.com",
  "mobile_number": "9876543210",
  "address": {
    "door_number": "1A",
    "street_name": "Main street",
    "village": "R.S puram",
    "city": "Coimbatore",
    "pincode": "641031",
    "state": "Tamilnadu",
    "country": "India"
  },
  "social_media_links": [
    {
      "name": "instagram",
      "icon_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/social_media/insta_icon.jpg",
      "link": "www.instagram.com"
    }
  ],
  "created_at": "2025-11-12T16:25:58.832000",
  "updated_at": "2025-11-12T16:30:37.085000"
}

81. Remove social media link

PUT
/content/contact/{id}/remove-social-media-link

Request body:
{
  "id": "6914b472ca937e73c608eadf",
  "name": "instagram"
}

Response body:
{
  "message":"Social media link removed successfully"
}

82. Update Social Media link

PUT
/content/contact/{id}/update-social-media-link

Request body:
{
  "id": "6914b472ca937e73c608eadf",
  "name": "instagram",
  "link": "https://www.instagram.com"
}

Response body:
{
  "id": "6914b472ca937e73c608eadf",
  "email_id": "eazystay@example.com",
  "mobile_number": "9876543210",
  "address": {
    "door_number": "1A",
    "street_name": "Main street",
    "village": "R.S puram",
    "city": "Coimbatore",
    "pincode": "641031",
    "state": "Tamilnadu",
    "country": "India"
  },
  "social_media_links": [
    {
      "name": "instagram",
      "icon_url": "https://raw.githubusercontent.com/Santhiya-sm-15/EazyStay-Images/main/images/social_media/insta_icon.jpg",
      "link": "https://www.instagram.com"
    }
  ],
  "created_at": "2025-11-12T16:25:58.832000",
  "updated_at": "2025-11-12T16:30:37.085000"
}

83. Add Terms and Conditions

POST
/content/terms-and-conditions

Request body:
{
  "term": "Reschedule",
  "condition": "If a booking is rescheduled, price may vary. In that case, 80% of refund will be done or extra payment need to be done by the customer based on the cases."
}

Response body:
{
  "term": "Reschedule",
  "condition": "If a booking is rescheduled, price may vary. In that case, 80% of refund will be done or extra payment need to be done by the customer based on the cases.",
  "id": "6916a3a13f861ea82ba3ddd2",
  "created_at": "2025-11-14T03:36:01.741000",
  "updated_at": "2025-11-14T03:36:01.741000"
}

84. Update terms and conditions:

PUT
/content/terms-and-conditions/{id}

Request body:
{
  "id": "6916a3a13f861ea82ba3ddd2",
  "term": "Rescheduling policy"
}

Response body:
{
  "term": "Rescheduling policy",
  "condition": "If a booking is rescheduled, price may vary. In that case, 80% of refund will be done or extra payment need to be done by the customer based on the cases.",
  "id": "6916a3a13f861ea82ba3ddd2",
  "created_at": "2025-11-14T03:36:01.741000",
  "updated_at": "2025-11-14T03:37:17.427000"
}

85. Remove terms and conditions

DELETE
/content/terms-and-conditions/{id}

Request body:
{
  "id": "6916a3a13f861ea82ba3ddd2"
}

Response body:
{
  "message":"Terms and condition removed successfully"
}

86. Get terms and conditions

GET
/content/terms-and-conditions

Request body:
-

Response body:
[
  {
    "term": "Rescheduling policy",
    "condition": "If a booking is rescheduled, price may vary. In that case, 80% of refund will be done or extra payment need to be done by the customer based on the cases.",
    "id": "6916a3a13f861ea82ba3ddd2",
    "created_at": "2025-11-14T03:36:01.741000",
    "updated_at": "2025-11-14T03:37:17.427000"
  }
]

87. Add cancellation policies

POST
/content/cancellation-policies

Request body:
{
    "days_before": 1,
    "percentage": 50
}

Response body:
{
    "days_before": 1,
    "percentage": 50,
    "id": "6914b8eedf49e3c8bcd1d2e2",
    "created_at": "2025-11-12T16:42:22.846000",
    "updated_at": "2025-11-12T16:42:22.846000"
}

88. Update cancellation policies

PUT
/content/cancellation-policy/{id}

Request body:
{
    "id": "6914b8eedf49e3c8bcd1d2e2",
    "days_before": 1,
    "percentage": 30
}

Response body:
{
    "days_before": 1,
    "percentage": 30,
    "id": "6914b8eedf49e3c8bcd1d2e2",
    "created_at": "2025-11-12T16:42:22.846000",
    "updated_at": "2025-11-12T16:45:22.846000"
}

89. Get cancellation policies

GET
/content/cancellation-policies

Request body:
-

Response body:
[
  {
    "days_before": 1,
    "percentage": 50,
    "id": "6914b8eedf49e3c8bcd1d2e2",
    "created_at": "2025-11-12T16:42:22.846000",
    "updated_at": "2025-11-12T16:42:22.846000"
  },
  {
    "days_before": 3,
    "percentage": 80,
    "id": "6914b8f8df49e3c8bcd1d2e4",
    "created_at": "2025-11-12T16:42:32.262000",
    "updated_at": "2025-11-12T16:42:32.262000"
  },
  {
    "days_before": 7,
    "percentage": 100,
    "id": "6914b900df49e3c8bcd1d2e6",
    "created_at": "2025-11-12T16:42:40.712000",
    "updated_at": "2025-11-12T16:43:33.243000"
  }
]

90. Create backup

POST
/backup

Request body:
{
  "tables_list": [
    "rooms"
  ]
}

Response body:
{
  "id": 2,
  "type": "Backup",
  "tables_list": [
    "rooms"
  ],
  "file_name": "eazystay_backup_20251114_091513.dump",
  "created_at": "2025-11-14T03:45:14.174748+05:30"
}

91. Create restore

POST
/restore

Request body:
{
    "tables_list": [
      "rooms"
    ],
    "file_name": "eazystay_backup_20251114_091513.dump"
}

Response body:
{
    "id": 3,
    "type": "Restore",
    "tables_list": [
      "rooms"
    ],
    "file_name": "eazystay_backup_20251114_091513.dump",
    "created_at": "2025-11-14T03:45:14.174748+05:30"
}

92. Get backup,restore

Request body:
-

Response body:
[
  {
    "id": 1,
    "type": "Backup",
    "tables_list": [
      "rooms",
      "payments"
    ],
    "file_name": "eazystay_backup_20251112_154031.dump",
    "created_at": "2025-11-12T10:10:33.397717+05:30"
  },
  {
    "id": 2,
    "type": "Backup",
    "tables_list": [
      "rooms"
    ],
    "file_name": "eazystay_backup_20251114_091513.dump",
    "created_at": "2025-11-14T03:45:14.174748+05:30"
  }
]

93. Download users report

GET
/reports/users

Request body:
{
  "status":["login","logout"],
  "from_date":null,
  "to_date":null
}

Response body:
DOWNLOAD FILE user_report_20251114_092023.pdf

94. Download bookings report

GET
/reports/bookings

Request body:
{
  "status":["Ongoing","Upcoming"],
  "from_date":null,
  "to_date":null
}

Response body:
DOWNLOAD FILE booking_report_20251114_092023.pdf

95. Dashboard

GET
/dashboard

Request body:
-

Response body:
-

96. Welcome

GET
/

Request body:
-

Response body:
{
  "message": "Welcome to EazyStay - Hotel Booking"
}

97. Refresh access token:

GET
/refresh-access-token

Request body:
-

Response body:
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJzYW50aGl5YXNtMTVAZ21haWwuY29tIiwiaWQiOjEsInJvbGVfaWQiOjIsImV4cCI6MTc2MzA5MzQ1OCwidHlwZSI6ImFjY2VzcyIsInNjb3BlcyI6bnVsbCwianRpIjoiYzYwZDJhZmEtYWMzYi00MWYyLWE1NTgtNjZjMjM5ODAzODhlIn0.iEJ7USW8yT8U-rzn9frkg_6-t42wkLfI2uwMh5X69sY",
  "token_type": "bearer"
}