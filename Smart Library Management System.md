# **Smart Library Management System (SLMS)** 

# **Software Requirements Specification (SRS) & Software Design Document (SDD)** 

# **Part 1 - Project Foundation, Requirements & Architecture** 

**Version:** 1.0 

**Project Type:** Enterprise Spring Boot Microservices Application 

**Architecture:** Microservices + Event Driven Architecture 

**Authors:** Team (3 Members) 

# **1. Project Overview** 

# **Project Name** 

# **Smart Library Management System (SLMS)** 

# **Project Description** 

The Smart Library Management System is a modern, microservice-based application designed to simplify and automate library operations. It enables librarians to efficiently manage books, shelves, students, borrowing, reservations, and notifications while providing students with a seamless experience to search, reserve, and borrow books. 

Unlike traditional systems that require librarians to manually search for books, this system uses **QR Code technology** to uniquely identify each physical book. Every book receives a generated QR code, allowing librarians to instantly retrieve book information during borrowing and returning using a webcam or mobile device. 

The system follows an **event-driven architecture** where asynchronous events such as book returns, reservation availability, and overdue reminders are processed using RabbitMQ. 

Authentication is secured using **Google OAuth 2.0** , ensuring users can log in with their Google accounts without maintaining separate passwords. 

# **2. Problem Statement** 

Traditional library management systems often suffer from: 

- Manual book searching during borrowing and returns 

- Slow reservation handling 

- Lack of automatic notifications 

- Poor inventory visibility 

- Limited scalability 

- Weak authentication 

- Monolithic architecture that is difficult to maintain 

The proposed Smart Library Management System solves these problems using QR codes, microservices, Google OAuth, and RabbitMQ. 

# **3. Objectives** 

The primary objectives are: 

- Digitize library operations 

- Reduce manual work for librarians 

- Improve student experience 

- Provide secure authentication 

- Support real-time reservation notifications 

- Demonstrate enterprise Spring Boot architecture 

- Apply event-driven communication using RabbitMQ 

- Build a scalable and maintainable application 

# **4. Project Scope** 

# **Included** 

- Google OAuth Login 

- Role-based access 

- Book Management 

- Category Management 

- Shelf Management 

- Student Management 

- QR Code Generation 

- QR Code Scanning 

- Borrow Books 

- Return Books 

- Reserve Books 

- Notification System 

- RabbitMQ Integration 

- REST APIs 

- Search 

- Filters 

- Pagination 

- Sorting 

- Swagger Documentation 

# **Excluded** 

- Online payment 

- Fine payment gateway 

- Mobile application 

- RFID hardware 

- IoT sensors 

- Barcode printers 

- SMS gateway 

These may be future enhancements. 

# **5. Functional Requirements** 

# **Librarian** 

The librarian shall be able to 

- Login using Google 

- Add books 

- Update books 

- Delete books 

- Manage categories 

- Manage shelves 

- Generate QR codes 

- Print QR codes 

- Scan QR codes 

- Borrow books 

- Return books 

- View reservations 

- View overdue books 

- Search students 

- View reports 

# **Student** 

The student shall be able to 

- Login using Google 

- Search books 

- View book details 

- Reserve books 

- Cancel reservations 

- View borrowed books 

- View reservation history 

- Receive notifications 

# **Notification System** 

The system shall 

- Notify students when reserved books become available 

- Notify students when books are overdue 

- Notify librarians about reservation requests 

- Process notifications asynchronously using RabbitMQ 

# **6. Non Functional Requirements** 

# **Performance** 

- Response time below 2 seconds 

- Search results under 1 second 

- Support multiple concurrent users 

# **Security** 

- Google OAuth 2.0 

- JWT Authentication 

- HTTPS 

- Role Based Access Control 

- Secure API Gateway 

# **Scalability** 

The application shall support: 

- Independent service deployment 

- Independent databases 

- Horizontal scaling 

- Event-driven communication 

# **Reliability** 

- RabbitMQ guarantees message delivery 

- Database transactions 

- Centralized exception handling 

# **Maintainability** 

- Clean Architecture 

- Layered Spring Boot design 

- Modular microservices 

- Standard REST APIs 

# **7. Technology Stack** 

# **Backend** 

- Java 21 (or Java 17 LTS) 

- Spring Boot 3.x 

- Spring Security 

- Spring Data JPA 

- Spring Cloud Gateway 

- Spring Validation 

# **Authentication** 

- Google OAuth 2.0 

- JWT 

# **Messaging** 

- RabbitMQ 

# **Database** 

- MySQL 

# **Documentation** 

- Swagger/OpenAPI 

# **QR Code** 

- ZXing 

# **Build Tool** 

- Maven 

# **Version Control** 

- Git 

- GitHub 

# **Frontend** 

Recommended: 

- React 

Alternative: 

- Thymeleaf 

# **8. System Architecture** 

+----------------------+ 

|      React Web App   | +----------+-----------+ | | Google OAuth Login 

| | +-----------v------------+ |   Spring Cloud Gateway | +-----------+------------+ | -------------------------------------------------|                    |                  |         | |                    |                  |         | +--------v------+   +---------v------+  +--------v-------+ | 

| Book Service  |   | User Service   |  | Borrow Service | | +--------+------+   +---------+------+  +--------+-------+ | |                    |                  |         | |                    |                  |         | Books DB             Users DB         Borrow DB       | |          | 

|          | RabbitMQ        | |          | +--------v--------+ | | Notification    | | | Service         | | +--------+--------+ | |          | Notification DB   | 

# **9. Microservice Architecture** 

# **Service 1** 

Book Service 

Responsibilities 

- Book CRUD 

- Category CRUD 

- QR Generation 

- Search 

- Filtering 

- Book Availability 

Own Database 

Books_DB 

# **Service 2** 

User Service 

Responsibilities 

- Student Management 

- Librarian Management 

- Google OAuth 

- Roles 

- Shelf Management 

Own Database 

Users_DB 

# **Service 3** 

Borrow Service 

Responsibilities 

- Borrow Books 

- Return Books 

- Reservations 

- Borrow History 

- Due Dates 

Own Database 

Borrow_DB 

# **Service 4** 

Notification Service 

Responsibilities 

- RabbitMQ Consumer 

- Reservation Notifications 

- Email Notifications (Future) 

- Event Processing 

Own Database 

Notification_DB 

# **10. API Gateway** 

Technology 

Spring Cloud Gateway 

Responsibilities 

- Request Routing 

- JWT Validation 

- Authentication 

- Logging 

- CORS 

- Rate Limiting (Future) 

- Load Balancing (Future) 

All client requests pass through the API Gateway before reaching any microservice. 

# **11. Authentication Flow** 

User 

↓ 

Click Login 

↓ 

Google OAuth 2.0 

↓ 

Google verifies identity 

↓ 

Backend receives Google Token 

↓ 

Spring Security validates token 

↓ 

Create JWT 

↓ 

Return JWT to Client 

↓ 

Client stores JWT 

↓ 

Every API request includes JWT 

↓ 

Gateway validates JWT 

↓ 

Request forwarded to correct microservice 

# **12. QR Code Workflow** 

Each physical book receives one unique QR code. 

Example QR Data 

BOOK-1001 

Only the Book ID is stored in the QR code. 

No book information such as title, author, or category is stored inside the QR code. 

# **QR Generation** 

Create Book 

↓ 

Save Book 

↓ 

Generate QR 

↓ 

Store QR Image 

↓ 

Print QR 

↓ 

Attach QR to Book 

# **QR Scan Workflow** 

Librarian scans QR 

↓ 

Camera reads BOOK-1001 

↓ 

Frontend sends BOOK_ID 

↓ 

Book Service 

↓ 

Retrieve Book Details 

↓ 

Display Book 

↓ 

Borrow or Return 

# **13. Why RabbitMQ?** 

RabbitMQ allows services to communicate asynchronously. 

Example 

Without RabbitMQ 

Return Book 

↓ 

Borrow Service 

↓ 

Notification Service 

↓ 

Student 

If Notification Service is unavailable, the borrowing process fails. 

# With RabbitMQ 

Return Book 

↓ 

Borrow Service 

↓ 

Publish Event 

↓ 

RabbitMQ 

↓ 

Notification Service 

↓ 

Student 

The borrow operation completes immediately, while notifications are processed independently. 

# **14. Event Driven Architecture** 

The following events are supported: 

BookBorrowedEvent 

BookReturnedEvent 

BookReservedEvent 

ReservationCancelledEvent 

BookAvailableEvent 

BookOverdueEvent 

NotificationSentEvent 

These events are published by the Borrow Service and consumed by the Notification Service through RabbitMQ. 

# **15. Development Principles** 

The project follows: 

- RESTful API Design 

- Microservice Architecture 

- Event-Driven Architecture 

- Clean Architecture 

- Layered Architecture 

- SOLID Principles 

- Separation of Concerns 

- Dependency Injection 

- DTO Pattern 

- Repository Pattern 

- Service Layer Pattern 

- Role-Based Authorization 

- API-First Development 

- OpenAPI Documentation 

# **16. Database Design Overview** 

The Smart Library Management System follows a **database-per-service** architecture to align with the microservices design. 

Each service owns its own database and does not directly access another service's database. 

Book Service 

│ 

Books_DB 

User Service 

│ 

Users_DB 

Borrow Service 

│ 

Borrow_DB 

Notification Service 

│ 

Notification_DB 

This provides: 

- Loose coupling 

- Better scalability 

- Independent deployment 

- Easier maintenance 

# **17. Entity Relationship Diagram (Logical)** 

Category 

────────────── 

category_id (PK) 

name 

description 

│ 

│1 

│ 

│* 

Book 

────────────── book_id (PK) 

isbn 

title 

author 

publisher 

edition 

language 

description status 

qr_code_path 

category_id (FK) shelf_id (FK) 

│ │* 

│ │1 

Shelf 

────────────── 

shelf_id (PK) 

code 

floor 

section 

capacity 

----------------------------------- 

Student 

────────────── 

student_id (PK) 

name email google_id 

phone 

role 

│ │1 │ 

│* 

BorrowRecord 

────────────── borrow_id (PK) book_id (FK) student_id (FK) borrow_date due_date return_date status 

Book 

│ │1 │ │* 

Reservation 

────────────── reservation_id (PK) book_id (FK) student_id (FK) reservation_date queue_position status 

BorrowRecord 

│ 

│1 │ │* 

Notification 

────────────── notification_id (PK) student_id 

message 

type 

status 

created_at 

# **18. Books Database** 

Database Name 

books_db 

Contains 

- books 

- categories 

- shelves 

# **19. Book Entity** 

Table 

books 

Fields 

**Column Type** id BIGINT isbn VARCHAR(20) title VARCHAR(255) author VARCHAR(255) publisher VARCHAR(255) edition VARCHAR(50) language VARCHAR(50) description TEXT qr_code_path VARCHAR(255) 

**Column Type** status ENUM category_id BIGINT shelf_id BIGINT created_at TIMESTAMP updated_at TIMESTAMP Indexes ISBN 

TITLE 

AUTHOR 

**20. Category Entity** Table categories Fields **Column Type** id BIGINT name VARCHAR(100) description TEXT Relationship One Category 

↓ 

Many Books 

# **21. Shelf Entity** 

Table 

shelves Fields 

**Column Type** id BIGINT code VARCHAR(20) floor INT section VARCHAR(100) capacity INT description TEXT Relationship One Shelf 

↓ 

Many Books 

# **22. Users Database** 

Database 

users_db 

Contains 

- users 

- roles 

# **23. User Entity** 

Table 

users 

Fields 

**Column Type** 

id BIGINT 

google_id VARCHAR(255) full_name VARCHAR(255) email VARCHAR(255) phone VARCHAR(20) role_id BIGINT 

created_at TIMESTAMP 

Unique Constraints 

email 

google_id 

# **24. Role Entity** 

Table 

roles 

Fields 

# **Column Type** 

id BIGINT 

role_name VARCHAR(50) 

Values 

LIBRARIAN 

# STUDENT 

Relationship 

One Role 

↓ 

Many Users 

# **25. Borrow Database** 

Database 

borrow_db 

Contains 

- borrow_records 

- reservations 

# **26. Borrow Record Entity** 

Table 

borrow_records 

Fields 

|**Column**|**Type**|
|---|---|
|id|BIGINT|
|book_id|BIGINT|
|student_id|BIGINT|
|borrow_date|DATE|
|due_date|DATE|
|return_date|DATE|
|status|ENUM|
|Relatonship||
|One Student||
|↓||
|Many Borrow<br>-----------------|Records|
|<br>One Book||
|↓||
|Many Borrow|Records|



# **27. Reservation Entity** 

Table 

reservations 

Fields 

|**Column**|**Type**|
|---|---|
|id|BIGINT|
|book_id|BIGINT|
|student_id|BIGINT|
|reservaton_date|TIMESTAMP|
|queue_positon|INT|



status ENUM Relationship One Book 

↓ 

Many Reservations 

# **28. Notification Database** 

Database 

notification_db 

Contains 

- notifications 

# **29. Notification Entity** 

Table 

notifications 

Fields 

**Column Type** id BIGINT student_id BIGINT 

message TEXT type VARCHAR(50) status VARCHAR(50) created_at TIMESTAMP 

# **30. Enumerations** 

# **Book Status** 

AVAILABLE 

BORROWED 

RESERVED 

LOST 

MAINTENANCE 

# **Borrow Status** 

BORROWED 

RETURNED 

# OVERDUE 

# **Reservation Status** 

WAITING 

READY_FOR_PICKUP 

CANCELLED 

COMPLETED 

EXPIRED 

# **Notification Status** 

PENDING 

SENT 

FAILED 

READ 

**Notification Type** 

BOOK_AVAILABLE 

BOOK_RETURNED 

BOOK_OVERDUE 

RESERVATION_CANCELLED 

# **31. Foreign Keys** 

Books 

category_id 

↓ 

categories.id 

shelf_id 

↓ 

shelves.id 

Borrow Record student_id 

↓ 

users.id 

book_id 

↓ 

books.id 

Reservation 

student_id 

↓ 

users.id 

book_id 

↓ 

books.id 

# **32. Validation Rules** 

**Book** 

Title 

Required 

Minimum 2 characters 

Maximum 255 characters 

ISBN 

Required 

Unique 

Author 

Required Category 

Required 

# **User** 

Email 

Required 

Valid email 

Unique 

Google ID 

Required 

Unique 

Phone 

10–15 digits 

# **Borrow Record** 

Borrow Date 

Required 

Due Date 

Must be after Borrow Date 

# **Reservation** 

Queue Position 

Must be greater than 0 

# **33. Recommended Database Indexes** 

Books 

isbn 

title 

author 

status 

Users 

email 

google_id 

Borrow Records student_id 

book_id 

status 

Reservations 

book_id 

student_id 

status 

These indexes improve search and filtering performance. 

# **34. Sample Book Record** 

{ 

"id": 1001, 

"isbn": "9780132350884", 

"title": "Clean Code", 

"author": "Robert C. Martin", "publisher": "Prentice Hall", "edition": "1st", "language": "English", "status": "AVAILABLE", "category_id": 3, "shelf_id": 5, "qr_code_path": "/qr/BOOK-1001.png" 

} 

# **35. Sample Reservation Record** 

{ 

"id": 20, "book_id": 1001, 

"student_id": 34, 

"reservation_date": "2026-07-18T10:15:00", 

"queue_position": 1, 

"status": "WAITING" 

} 

# **36. Sample Borrow Record** 

{ 

"id": 500, 

"book_id": 1001, 

"student_id": 34, 

"borrow_date": "2026-07-18", 

"due_date": "2026-08-01", 

"return_date": null, 

"status": "BORROWED" 

} 

# **37. Design Considerations** 

- Each microservice owns its own database. 

- Services communicate through REST APIs and RabbitMQ events, not by directly querying another service's database. 

- Book details are stored only in the database; QR codes contain only a unique BOOK_ID. 

- Database tables are normalized to reduce redundancy while remaining simple enough for a university project. 

- Status values use enums to ensure consistent state management. 

# **38. Book Service Overview** 

**Service Name** 

Book Service 

# **Responsibilities** 

The Book Service is responsible for: 

- Book Management 

- Category Management 

- QR Code Generation 

- Book Availability 

- Search 

- Filtering 

- Pagination 

- Sorting 

- Book Statistics 

# **39. Book Service Architecture** 

API Gateway 

│ │ Book Service 

┌────────── `┼` ──────────────┐ │          │              │ Controller   Service      Repository │          │              │ └────────── `┼` ──────────────┘ │ Books_DB │ ZXing QR Generator 

# **40. Spring Boot Package Structure** 

book-service 

│ 

`├` ── config 

│ 

`├` ── controller 

│ 

`├` ── dto 

│ 

`├` ── entity 

│ 

`├` ── enums 

│ 

`├` ── exception 

│ 

`├` ── mapper 

│ 

`├` ── repository 

│ 

`├` ── security 

│ 

`├` ── service 

│ 

`├` ── util 

│ 

`├` ── qr 

│ 

└── BookServiceApplication.java 

# **41. REST APIs** 

# **Book CRUD** 

**Create Book** 

POST /api/books 

Request { 

"isbn":"9780132350884", 

"title":"Clean Code", 

"author":"Robert C. Martin", 

"publisher":"Prentice Hall", 

"edition":"1st", 

"language":"English", 

"description":"Software Engineering", "categoryId":1, 

"shelfId":3 

} 

Response 

{ 

"message":"Book created successfully", 

"bookId":1001 

} 

HTTP Status 

201 CREATED 

# **Get All Books** 

GET /api/books 

Response 

[ 

"id":1001, 

"title":"Clean Code", 

"status":"AVAILABLE" } 

] 

# **Get Book By ID** 

GET /api/books/{id} 

# **Update Book** 

PUT /api/books/{id} 

# **Delete Book** 

DELETE /api/books/{id} 

# **42. Search APIs** 

# **Search by Title** 

GET /api/books/search?title=clean 

# **Search by Author** 

GET /api/books/search?author=martin 

# **Search by ISBN** 

GET /api/books/search?isbn=9780132350884 

# **Search by Category** 

GET /api/books/search?category=Programming 

# **43. Filter APIs** 

Available Books 

GET /api/books?status=AVAILABLE 

Borrowed Books 

GET /api/books?status=BORROWED 

Reserved Books 

GET /api/books?status=RESERVED 

Lost Books 

GET /api/books?status=LOST 

Books by Shelf 

GET /api/books?shelf=3 

Books by Language 

GET /api/books?language=English 

# **44. Pagination** 

Example 

GET /api/books?page=0&size=10 

Page 2 

GET /api/books?page=1&size=10 

# **45. Sorting** 

Sort by Title 

GET /api/books?sort=title,asc 

Sort by Author 

GET /api/books?sort=author,desc 

Sort by Date 

GET /api/books?sort=createdAt,desc 

# **46. Category APIs** 

Create Category 

POST /api/categories 

Get Categories 

GET /api/categories 

Update Category 

PUT /api/categories/{id} 

Delete Category 

DELETE /api/categories/{id} 

# **47. QR Code Generation** 

Technology 

ZXing 

Every new book automatically generates a QR code. 

Example 

BOOK-1001 

QR contains only 

BOOK_ID 

# **Generation Flow** 

Create Book 

↓ 

Save Book 

↓ 

Generate BOOK_ID 

↓ 

Generate QR 

↓ 

Save PNG 

↓ 

Save File Path 

↓ 

Return Book 

# **48. QR Storage** 

Recommended 

/qr/ 

BOOK-1001.png 

BOOK-1002.png 

BOOK-1003.png 

Database stores 

qr_code_path 

Example 

/qr/BOOK-1001.png 

# **49. Download QR** 

GET /api/books/{id}/qr 

Response 

PNG Image 

# **50. Book Statistics** 

Total Books 

GET /api/books/statistics/total 

Available Books 

GET /api/books/statistics/available 

Borrowed Books 

GET /api/books/statistics/borrowed 

Reserved Books 

GET /api/books/statistics/reserved 

Popular Categories 

GET /api/books/statistics/categories 

# **51. Validation** 

# ISBN 

- Required 

- Unique 

# Title 

- Required 

- Min 2 characters 

- Max 255 characters 

# Author 

- Required 

# Category 

- Required 

# Shelf 

- Required 

Language 

- Required 

# **52. Error Responses** 

Book Not Found 404 NOT FOUND 

Duplicate ISBN 409 CONFLICT Invalid Request 400 BAD REQUEST 

Unauthorized 

401 UNAUTHORIZED 

Forbidden 

403 FORBIDDEN 

Internal Server Error 

500 INTERNAL SERVER ERROR 

# **53. Exception Handling** 

Global Exception Handler 

Examples 

BookNotFoundException 

DuplicateBookException 

CategoryNotFoundException 

InvalidQRCodeException 

# **54. Logging** 

Every action is logged. 

Examples 

Book Created 

Book Updated 

Book Deleted 

QR Generated 

QR Downloaded 

# **55. Security** 

Only Librarian can 

- Create Book 

- Update Book 

- Delete Book 

- Generate QR 

Student can 

- View Books 

- Search Books 

- Filter Books 

# **56. Book Service Workflow** 

Librarian 

↓ 

Create Book 

↓ 

Save Database 

↓ 

Generate QR 

↓ 

Store QR Path 

↓ 

Return Success 

# **57. QR Scan Workflow** 

Scan QR 

↓ 

Frontend reads 

BOOK-1001 

↓ 

GET 

/api/books/scan/BOOK-1001 

↓ 

Book Service 

↓ 

Find Book 

↓ 

Return Book Details 

# **58. Sample Scan Response** 

{ 

"id":1001, 

"title":"Clean Code", 

"author":"Robert C. Martin", 

"status":"AVAILABLE", 

"shelf":"A-03" 

} 

# **59. Book Service Responsibilities Summary** 

- Book CRUD 

- Category CRUD 

- QR Generation 

- QR Download 

- Search 

- Filter 

- Pagination 

- Sorting 

- Statistics 

- Validation 

- Security 

- Exception Handling 

- Logging 

# **60. User Service Overview** 

# **Service Name** 

User Service 

# **Responsibilities** 

The User Service is responsible for: 

- Google OAuth 2.0 Authentication 

- User Management 

- Role Management 

- Shelf Management 

- Student Management 

- Librarian Management 

- JWT Generation 

- Authorization 

# **61. User Service Architecture** 

API Gateway 

│ 

│ 

User Service 

┌────────── `┼` ──────────────┐ │          │              │ 

Controller   Service      Repository 

│          │              │ └────────── `┼` ──────────────┘ │ Users_DB 

# **62. Package Structure** 

user-service 

│ 

`├` ── config 

`├` ── controller 

`├` ── dto 

`├` ── entity 

`├` ── enums 

`├` ── exception 

`├` ── mapper 

`├` ── repository 

`├` ── security 

`├` ── service 

`├` ── oauth 

`├` ── jwt 

└── UserServiceApplication.java 

# **63. Authentication Flow** 

User 

↓ 

Click Login 

↓ 

Google OAuth 

↓ 

Google verifies identity 

↓ 

Spring Security validates token 

↓ 

Check if user exists 

- ↓ 

If new user 

- ↓ 

Create User 

- ↓ 

Generate JWT 

- ↓ 

Return JWT 

↓ 

Client stores JWT 

# ↓ 

JWT attached to every request 

↓ 

Gateway validates JWT 

# **64. User Entity** 

User 

|**Field**|**Type**|
|---|---|
|id|Long|
|googleId|String|
|fullName|String|
|email|String|
|phone|String|
|role|Enum|
|createdAt|Timestamp|
|updatedAt|Timestamp|



# **65. Roles** 

LIBRARIAN 

STUDENT 

Permissions 

# **Librarian** 

Manage Books Manage Categories Manage Shelves Borrow Books Return Books 

View Reports 

# **Student** 

Search Books 

Reserve Books 

Cancel Reservation 

View Borrow History 

Cannot Edit Books 

Cannot Delete Books 

# **66. Shelf Entity** 

|**Field**|**Type**|
|---|---|
|id|Long|
|code|String|



**Field Type** floor Integer section String capacity Integer description String Example Shelf A-01 

Floor 1 

Programming Section 

# **67. Student APIs** 

Create Student POST /api/users/students Get Students GET /api/users/students Get Student GET /api/users/students/{id} Update Student PUT /api/users/students/{id} Delete Student DELETE /api/users/students/{id} 

# **68. Librarian APIs** 

Create 

POST /api/users/librarians 

Get 

GET /api/users/librarians 

Update 

PUT /api/users/librarians/{id} 

Delete 

DELETE /api/users/librarians/{id} 

# **69. Shelf APIs** 

Create Shelf 

POST /api/shelves 

Get Shelves 

GET /api/shelves 

Get Shelf 

GET /api/shelves/{id} 

Update Shelf 

PUT /api/shelves/{id} 

Delete Shelf 

DELETE /api/shelves/{id} 

# **70. Shelf Extra Features** 

Books in Shelf 

GET /api/shelves/{id}/books 

Shelf Utilization 

GET /api/shelves/{id}/statistics 

Empty Shelves 

GET /api/shelves/empty 

Available Space 

GET /api/shelves/available 

# **71. User Search APIs** 

Search Student 

GET /api/users/search?name=john 

Search by Email 

GET /api/users/search?email=john@gmail.com 

Search by Role 

GET /api/users?role=STUDENT 

# **72. Filtering** 

Students 

GET /api/users?role=STUDENT 

Librarians 

GET /api/users?role=LIBRARIAN 

Recent Users 

GET /api/users?sort=createdAt,desc 

# **73. Pagination** 

GET /api/users?page=0&size=20 

Sorting 

GET /api/users?sort=fullName,asc 

# **74. JWT Structure** 

JWT contains 

User ID 

Email 

Role 

Issued Time 

Expiration Time 

JWT Lifetime 

24 Hours 

# **75. Google OAuth Configuration** 

Scopes 

openid 

email 

profile 

User information retrieved 

Google ID 

Email 

Name 

Profile Picture (optional) 

# **76. User Registration Flow** 

First Login 

↓ 

Google OAuth 

↓ 

Retrieve Profile 

↓ 

Check Database 

↓ 

User not found 

↓ 

Create User 

↓ 

Assign Default Role 

↓ 

Generate JWT 

↓ 

Return Login Success 

# **77. Existing User Login** 

Google Login 

↓ 

User Exists 

↓ 

Generate JWT 

↓ 

# Login Successful 

# **78. Validation Rules** 

Email 

- Required 

- Valid Email 

Google ID 

- Required 

- Unique 

# Phone 

- Optional 

- 10–15 digits 

# Role 

- Required 

# **79. Exception Handling** 

Examples 

UserNotFoundException 

DuplicateEmailException 

InvalidRoleException 

GoogleAuthenticationException 

ShelfNotFoundException 

# **80. Security Rules** 

Public 

/auth/google 

Student 

GET /books 

GET /reservations 

POST /reservations 

Librarian 

POST /books 

PUT /books 

DELETE /books 

POST /borrow 

POST /return 

# **81. User Statistics** 

Total Users 

GET /api/users/statistics/total 

Students 

GET /api/users/statistics/students 

Librarians 

GET /api/users/statistics/librarians 

Most Active Students 

GET /api/users/statistics/active 

# **82. Logging** 

Every important user activity is logged. 

Examples 

User Logged In 

Google Login Successful 

JWT Generated 

Student Created 

Shelf Created 

Shelf Updated 

Role Changed 

# **83. Sample Login Response** 

{ 

"token":"eyJhbGciOiJIUzI1Ni...", 

"user":{ 

"id":15, 

"name":"John Doe", 

"email":"john@gmail.com", 

"role":"STUDENT" 

} 

} 

# **84. Sample Shelf Response** 

{ 

"id":3, 

"code":"A-03", 

"floor":1, 

"section":"Programming", 

"capacity":120 

} 

# **85. User Service Responsibilities Summary** 

The User Service is responsible for: 

- Google OAuth 2.0 

- JWT Authentication 

- Student CRUD 

- Librarian CRUD 

- Shelf CRUD 

- Role Management 

- Search 

- Filter 

- Pagination 

- Sorting 

- Validation 

- Exception Handling 

- Security 

- Statistics 

- Logging 

# **Recommended Improvement (Important)** 

Instead of creating **Student CRUD** and **Librarian CRUD** separately, a more realistic approach is to have a single **User CRUD** with a role field (STUDENT or LIBRARIAN). 

For example: 

POST /api/users 

GET /api/users 

GET /api/users/{id} 

PUT /api/users/{id} 

DELETE /api/users/{id} 

Then use filtering: 

GET /api/users?role=STUDENT 

GET /api/users?role=LIBRARIAN 

This is how most real-world systems are designed and reduces duplicated code while still supporting both user types. 

# **86. Borrow Service Overview** 

# **Service Name** 

Borrow Service 

# **Responsibilities** 

The Borrow Service manages the complete lifecycle of borrowing library materials. 

It is responsible for: 

- Borrow Books 

- Return Books 

- Reservation Management 

- Due Date Management 

- Borrow History 

- Book Availability Updates 

- Publishing RabbitMQ Events 

- Fine Status (Future) 

- Borrow Statistics 

# **87. Borrow Service Architecture** 

API Gateway 

│ 

│ 

Borrow Service 

┌────────── `┼` ──────────────┐ │          │              │ 

Controller   Service      Repository 

│          │              │ └────────── `┼` ──────────────┘ │ Borrow_DB 

│ 

RabbitMQ Producer 

# **88. Package Structure** 

borrow-service │ 

`├` ── config 

`├` ── controller 

`├` ── dto 

`├` ── entity 

`├` ── enums 

`├` ── event 

`├` ── exception 

`├` ── mapper 

`├` ── repository 

`├` ── service 

`├` ── rabbitmq 

`├` ── producer 

`├` ── consumer 

└── BorrowServiceApplication.java 

# **89. Borrow Entity** 

|**Field**|**Type**|
|---|---|
|id|Long|
|bookId|Long|
|userId|Long|



borrowDate Date 

**Field Type** dueDate Date returnDate Date status Enum remarks String 

# **90. Reservation Entity** 

|**Field**|**Type**|
|---|---|
|id|Long|
|bookId|Long|
|userId|Long|



reservationDate Timestamp 

queuePosition Integer 

status Enum 

# **91. Borrow Status** 

BORROWED 

RETURNED 

OVERDUE 

# **92. Reservation Status** 

WAITING 

READY_FOR_PICKUP 

COMPLETED 

CANCELLED 

EXPIRED 

# **93. Borrow APIs** 

# **Borrow Book** 

POST /api/borrow 

Request 

{ 

"bookId":1001, 

"userId":12 

} 

Response 

{ 

"message":"Book borrowed successfully", 

"dueDate":"2026-08-05" 

} 

# **Return Book** 

POST /api/return 

Request 

"bookId":1001, 

"userId":12 

# **Borrow History** 

GET /api/borrow/history 

# **Borrow Details** 

GET /api/borrow/{id} 

# **Current Borrowed Books** 

GET /api/borrow/current 

# **Overdue Books** 

GET /api/borrow/overdue 

# **94. Reservation APIs** 

Reserve Book 

POST /api/reservations 

Request 

{ 

"bookId":1001, 

"userId":20 

} 

Cancel Reservation 

DELETE /api/reservations/{id} 

View Reservations 

GET /api/reservations 

Reservation Details 

GET /api/reservations/{id} 

My Reservations 

GET /api/reservations/my 

# **95. Borrow Workflow** 

Librarian 

↓ 

Scan QR Code 

↓ 

Book ID Retrieved 

↓ 

Borrow API 

↓ 

Check Book Availability 

↓ 

Check Student Eligibility 

↓ 

Save Borrow Record 

↓ 

Update Book Status 

↓ 

Publish BookBorrowedEvent 

↓ 

Return Success 

# **96. Return Workflow** 

Librarian 

↓ 

Scan QR 

↓ 

Find Borrow Record 

↓ 

Update Return Date 

↓ 

Book Status = AVAILABLE 

↓ 

Publish BookReturnedEvent 

↓ 

Check Reservation Queue 

↓ 

If Waiting Student Exists 

↓ 

Publish BookAvailableEvent 

# **97. Reservation Workflow** 

Student 

↓ 

Reserve Book 

↓ 

Book Currently Borrowed? 

↓ 

YES 

↓ 

Create Reservation 

↓ 

Queue Position Assigned 

↓ 

WAITING 

# **98. Queue System** 

If several students reserve the same book, reservations are processed in order. 

Example 

Book 

↓ 

Student A 

Queue 1 

- ↓ 

Student B 

Queue 2 

↓ 

Student C 

Queue 3 

When the book is returned: 

Student A receives notification first. 

# **99. Borrow Validation** 

Before borrowing: 

- Book exists 

- Student exists 

- Book is AVAILABLE 

- Student has not exceeded borrow limit 

- Student has no blocked account 

# **100. Suggested Borrow Rules** 

Maximum Books 

5 Books 

Borrow Duration 

14 Days 

Renewals 

1 Renewal 

Grace Period 

# 2 Days 

These values should be configurable. 

# **101. RabbitMQ Overview** 

RabbitMQ is used for asynchronous communication between microservices. 

Benefits 

- Loose coupling 

- Better scalability 

- Independent services 

- Reliable message delivery 

# **102. RabbitMQ Architecture** 

Borrow Service 

↓ 

Exchange 

↓ 

RabbitMQ 

- ↓ 

Notification Queue 

↓ 

Notification Service 

↓ 

Student 

# **103. RabbitMQ Exchange** 

Recommended 

library.exchange 

Type 

Topic Exchange 

# **104. Queues** 

notification.queue 

reservation.queue 

audit.queue (future) 

# **105. Routing Keys** 

book.borrowed 

book.returned 

book.available 

reservation.created 

reservation.cancelled 

book.overdue 

# **106. RabbitMQ Events** 

# **BookBorrowedEvent** 

"bookId":1001, 

"userId":15, 

"borrowDate":"2026-07-20" 

# **BookReturnedEvent** 

{ 

"bookId":1001, 

"userId":15 

} 

# **BookAvailableEvent** 

{ 

"bookId":1001 

} 

# **ReservationCreatedEvent** 

{ 

"reservationId":22, 

"bookId":1001, 

"userId":18 

} 

# **ReservationCancelledEvent** 

{ 

"reservationId":22 

} 

# **BookOverdueEvent** 

{ 

"borrowId":500 

} 

# **107. Notification Service** 

# **Responsibilities** 

- Receive RabbitMQ Events 

- Save Notifications 

- Notify Students 

- Track Notification Status 

- Future Email Support 

- Future SMS Support 

# **108. Notification APIs** 

All Notifications 

GET /api/notifications 

My Notifications 

GET /api/notifications/my 

Mark Read 

PUT /api/notifications/{id}/read 

Delete 

DELETE /api/notifications/{id} 

# **109. Notification Types** 

BOOK_AVAILABLE 

BOOK_RETURNED 

BOOK_OVERDUE 

RESERVATION_CONFIRMED 

RESERVATION_CANCELLED 

# **110. Notification Flow** 

Book Returned 

↓ 

Borrow Service 

↓ 

BookReturnedEvent 

↓ 

RabbitMQ 

↓ 

Notification Service 

↓ 

Create Notification 

↓ 

Student Opens App 

↓ 

Reads Notification 

# **111. Scheduled Jobs (Spring Scheduler)** 

The Borrow Service should automatically run scheduled tasks. 

Daily Overdue Check 

Every Day 

# 08:00 AM 

Job Flow 

Find Due Books 

↓ 

Compare Due Date 

↓ 

Still Borrowed? 

↓ 

YES 

↓ 

Mark OVERDUE 

↓ 

# Publish BookOverdueEvent 

# **112. Statistics APIs** 

Borrow Statistics 

GET /api/borrow/statistics 

Most Borrowed Books 

GET /api/borrow/statistics/popular 

Most Active Students 

GET /api/borrow/statistics/users 

Overdue Count 

GET /api/borrow/statistics/overdue 

Reservations 

GET /api/borrow/statistics/reservations 

# **113. Exception Handling** 

Examples 

BookUnavailableException 

BorrowLimitExceededException 

ReservationAlreadyExistsException 

BorrowRecordNotFoundException 

ReturnNotAllowedException 

# **114. Logging** 

Log the following actions: 

Book Borrowed 

Book Returned 

Reservation Created 

Reservation Cancelled 

RabbitMQ Event Published 

Notification Sent 

Overdue Book Detected 

# **115. Security** 

# **Student** 

Can 

- View Borrow History 

- Reserve Books 

- View Notifications 

Cannot 

- Borrow directly 

- Return books 

- Delete borrow records 

# **Librarian** 

Can 

- Borrow Books 

- Return Books 

- View All Borrow Records 

- Manage Reservations 

# **116. Borrow Service Responsibilities Summary** 

The Borrow Service is responsible for: 

- Borrow Books 

- Return Books 

- Reservation Queue 

- Borrow History 

- Due Date Management 

- Overdue Detection 

- RabbitMQ Producer 

- Notification Events 

- Validation 

- Logging 

- Security 

- Statistics 

# **Recommended Improvements (Production-Level)** 

For a more realistic system, consider adding: 

# **Inventory Validation** 

Before borrowing: 

Book Service 

↓ 

Is Book Available? 

↓ 

YES 

↓ 

Borrow Service Continues 

# **Distributed Communication** 

The Borrow Service should **not** access the books_db or users_db directly. Instead: 

- Call the **Book Service** to verify the book exists and is available. 

- Call the **User Service** to verify the user exists and is eligible. 

This preserves proper microservice boundaries. 

# **Idempotency** 

To prevent duplicate borrow operations (e.g., if the same request is sent twice), use an idempotency key or transaction check before creating a new borrow record. 

# **117. API Gateway Overview** 

# **Service Name** 

API Gateway 

The API Gateway is the single entry point for all client requests. Instead of communicating directly with individual microservices, clients send requests to the API Gateway, which routes them to the appropriate service. 

# **Responsibilities** 

- Route incoming requests 

- Validate JWT tokens 

- Authenticate users 

- Enforce authorization 

- Handle CORS 

- Centralize logging 

- Rate limiting (future) 

- Load balancing (future) 

# **118. Gateway Architecture** 

API Gateway (Port 8080) 

│ ┌─────────────── `┼` ────────────────┐ │               │                │ Book Service   User Service   Borrow Service 

│               │                │ └─────────────── `┼` ────────────────┘ 

│ 

Notification Service 

# **119. Gateway Routes** 

**Service Route** User Service /api/users/** Book Service /api/books/** Category Service /api/categories/** Shelf Service /api/shelves/** Borrow Service /api/borrow/** 

Reservation Service /api/reservations/** 

Notification Service /api/notifications/** 

Authentication /auth/** 

# **120. Spring Security Architecture** 

Client 

↓ 

JWT 

↓ 

API Gateway 

↓ 

JWT Filter 

↓ 

Spring Security 

↓ 

Authorization 

↓ 

Controller 

↓ 

Service 

- ↓ 

Repository 

# **121. Security Flow** 

Google Login 

↓ 

Receive Google Token 

↓ 

Validate Token 

↓ 

Generate JWT 

↓ 

Client Stores JWT 

↓ 

JWT Added to Authorization Header 

↓ 

API Gateway Validates JWT 

↓ 

Forward Request 

↓ 

Microservice Executes Request 

# **122. Authorization Header** 

Example 

Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5... 

# **123. Access Control Matrix** 

|**Endpoint**<br>**Student**|**Librarian**|
|---|---|
|View Books<br> <br>||
|Search Books<br> <br>||
|Reserve Book<br> <br>||
|View Notfcatons <br>||
|Borrow Book<br> <br>||
|Return Book<br> <br>||
|Create Book<br> <br>||
|Update Book<br> <br>||
|Delete Book<br> <br>||
|Manage Shelves<br> <br>||



# **Endpoint** 

# **Student Librarian** 

View Reports 

# **124. HTTP Status Codes** 

# **Code Description** 

- 200 Success 

- 201 Created 

- 204 No Content 

- 400 Bad Request 

- 401 Unauthorized 

- 403 Forbidden 

- 404 Not Found 

- 409 Conflict 

- 422 Validation Failed 

- 500 Internal Server Error 

# **125. Standard API Response** 

# **Success** 

{ 

"success": true, 

"message": "Book created successfully", 

"data": { 

"id": 1001 

- } 

} 

# **Error** 

{ 

"success": false, 

"message": "Book not found", 

"timestamp": "2026-07-18T15:00:00" 

} 

# **126. Global Exception Handling** 

A centralized exception handler should be implemented using @RestControllerAdvice. 

Exceptions include: 

BookNotFoundException 

UserNotFoundException 

DuplicateISBNException 

BorrowLimitExceededException 

ReservationNotFoundException 

InvalidTokenException 

AccessDeniedException 

# ValidationException 

# **127. Input Validation** 

Spring Validation annotations should be used. 

Examples 

@NotBlank 

@NotNull 

@Email 

@Size 

@Pattern 

@Min 

@Max 

@Positive 

Example 

@NotBlank 

private String title; 

# @Email 

private String email; 

# **128. Logging Strategy** 

# Use **SLF4J** with **Logback** . 

Important events to log: 

- User Login 

- JWT Generated 

- Book Created 

- Book Updated 

- Book Deleted 

- QR Generated 

- Book Borrowed 

- Book Returned 

- Reservation Created 

- RabbitMQ Event Published 

- Notification Sent 

- Exceptions 

# **129. Log Levels** 

TRACE 

DEBUG 

INFO 

WARN 

ERROR 

Example 

INFO  - Book Created 

WARN  - Book Already Borrowed 

ERROR - Database Connection Failed 

# **130. Audit Logging** 

Record important user actions for traceability. 

Example fields: 

# **Field Description** 

User ID Who performed the action Role Student/Librarian Action CREATE_BOOK 

Timestamp Action time 

IP Address Client IP 

# **131. API Documentation** 

# Use **Swagger / OpenAPI 3** . 

Features: 

- Interactive API testing 

- Request examples 

- Response examples 

- Authentication support 

- Error documentation 

URL 

/swagger-ui.html 

or 

- / swagger-ui/index.html 

# **132. Configuration Management** 

Configuration should be stored in application.yml. 

Example 

server: 

port: 8081 

spring: 

datasource: 

url: jdbc:mysql://localhost:3306/books_db 

Sensitive values should be stored using environment variables. 

Example 

DB_USERNAME 

DB_PASSWORD 

JWT_SECRET 

GOOGLE_CLIENT_ID 

GOOGLE_CLIENT_SECRET 

# **133. Docker Architecture** 

Docker Network 

│ ┌────────────── `┬` ─────────────── `┬` ──────────────┐ 

│              │               │              │ Gateway     User Service    Book Service   Borrow Service 

│              │               │              │ └────────────── `┼` ─────────────── `┼` ──────────────┘ │ RabbitMQ 

│ 

Notification Service 

│ MySQL 

# **134. Docker Containers** 

|**Container**|**Port**|
|---|---|
|API Gateway|8080|
|User Service|8081|
|Book Service|8082|
|Borrow Service|8083|
|Notfcaton Service|8084|
|RabbitMQ|5672|



**Container Port** RabbitMQ Management 15672 MySQL 3306 

# **135. Docker Compose Services** 

Recommended services: 

gateway 

user-service 

book-service 

borrow-service 

notification-service 

rabbitmq 

mysql 

# **136. Environment Variables** 

DB_HOST 

DB_PORT 

DB_NAME 

DB_USERNAME 

DB_PASSWORD 

JWT_SECRET 

GOOGLE_CLIENT_ID 

GOOGLE_CLIENT_SECRET 

RABBITMQ_HOST 

RABBITMQ_PORT 

# **137. Project Structure** 

smart-library-management-system 

│ 

`├` ── api-gateway 

`├` ── user-service 

`├` ── book-service 

`├` ── borrow-service 

`├` ── notification-service 

`├` ── common-library 

`├` ── docker 

`├` ── docs 

`├` ── scripts 

`├` ── postman 

- `├` ── README.md 

- └── docker-compose.yml 

# **138. Common Library Module** 

A shared module can be used for common code. 

Contents: 

- DTOs 

- API Response classes 

- Constants 

- Enums 

- Common Exceptions 

- Utility classes 

This avoids code duplication across services. 

# **139. Monitoring (Future)** 

Recommended tools: 

- Spring Boot Actuator 

- Prometheus 

- Grafana 

- Zipkin 

- Micrometer 

These tools help monitor application health, metrics, and distributed tracing. 

# **140. Testing Strategy** 

# **Unit Testing** 

- JUnit 5 

- Mockito 

# **Integration Testing** 

- Spring Boot Test 

- MockMvc 

# **API Testing** 

- Postman 

- Swagger 

# **Performance Testing (Future)** 

- JMeter 

# **141. CI/CD (Future)** 

Suggested pipeline: 

GitHub Push 

# ↓ 

GitHub Actions 

# ↓ 

Run Tests 

- ↓ 

# Build JAR 

↓ 

# Build Docker Images 

↓ 

# Deploy 

# **142. Coding Standards** 

- Follow RESTful API conventions. 

- Use constructor injection. 

- Separate Controller, Service, and Repository layers. 

- Use DTOs instead of exposing entities. 

- Follow SOLID principles. 

- Keep business logic in the Service layer. 

- Use meaningful class and method names. 

# **143. API Versioning** 

Use URL-based versioning. 

Examples: 

/api/v1/books 

/api/v1/users 

/api/v1/borrow 

This allows future versions without breaking existing clients. 

# **144. Deployment Diagram** 

Internet │ API Gateway │ ┌─────────────── `┼` ────────────────┐ │               │                │ User Service    Book Service    Borrow Service │               │                │ └─────────────── `┼` ────────────────┘ │ 

Notification Service 

# **145. Production Best Practices** 

- Use HTTPS for all communication. 

- Never hardcode secrets. 

- Validate all input. 

- Use database migrations (Flyway or Liquibase). 

- Enable CORS only for trusted origins. 

- Keep dependencies updated. 

- Use centralized logging. 

- Back up databases regularly. 

- Monitor service health with Spring Boot Actuator. 

- Protect RabbitMQ and MySQL with authentication. 

# **146. Module Responsibilities Summary** 

**Module Responsibility** API Gateway Routing & Authentication User Service Users, Roles, OAuth, JWT Book Service Books, Categories, QR Codes Borrow Service Borrowing, Returns, Reservations 

Notification Service RabbitMQ Consumer & Notifications 

RabbitMQ Event Messaging MySQL Persistent Storage 

# **Recommended Improvement** 

Instead of giving each microservice its own separate MySQL server, use **one MySQL server with separate databases** (users_db, books_db, borrow_db, notification_db). This keeps the architecture simple for a university assignment while still demonstrating proper microservice database isolation. 

# **147. System Overview Workflow** 

The overall workflow of the Smart Library Management System is illustrated below. 

User 

│ 

▼ 

Login with Google 

│ 

▼ 

Google OAuth 2.0 

│ 

▼ 

API Gateway 

│ 

┌───────────── `┼` ─────────────┐ 

▼ ▼ ▼ 

User Service   Book Service   Borrow Service 

│             │ 

│             ▼ 

│        RabbitMQ 

│             │ 

▼ ▼ 

Notification Service 

# **148. Borrow Book Sequence Diagram** 

Librarian 

│ 

│ Scan QR 

▼ 

Frontend 

│ 

▼ 

Book Service 

│ Find Book 

- 

Borrow Service 

│ 

│ Validate Student 

│ 

- │ Check Book Availability 

│ 

- │ Save Borrow Record 

│ 

- │ Update Book Status 

▼ 

RabbitMQ 

│ 

▼ 

Notification Service 

│ 

▼ 

Borrow Successful 

# **149. Return Book Sequence Diagram** 

Librarian 

│ 

│ Scan QR 

▼ 

Frontend 

│ 

▼ 

Borrow Service 

│ 

│ Update Return Date 

│ 

│ Mark Book AVAILABLE 

│ 

▼ 

RabbitMQ 

│ 

▼ 

Notification Service 

│ 

▼ 

Check Reservation Queue 

│ 

▼ 

Notify Next Student 

# **150. Reservation Sequence Diagram** 

Student 

│ 

│ Reserve Book 

▼ 

Borrow Service 

│ 

│ Book Borrowed? 

│ 

`├` ── No 

│      │ 

│      ▼ 

│ Borrow Immediately 

│ 

└── Yes 

│ 

▼ 

Create Reservation 

│ 

▼ 

Queue Position Assigned 

│ 

▼ 

WAITING 

# **151. QR Scan Workflow** 

Physical Book 

↓ 

# QR Code 

↓ 

Camera 

↓ Frontend Scanner ↓ 

BOOK-1001 

↓ 

Book Service 

↓ 

Book Details 

↓ 

Borrow / Return 

# **152. Google Login Sequence** 

User 

↓ 

Google Login 

↓ 

Google Authentication 

↓ 

User Service 

↓ 

Validate Token 

↓ 

Generate JWT 

↓ 

Gateway 

↓ 

Application 

# **153. Notification Workflow** 

Book Returned 

↓ 

Borrow Service 

↓ 

Publish Event 

↓ 

RabbitMQ 

↓ 

Notification Service 

↓ 

Store Notification 

↓ 

Student Views Notification 

# **154. Use Case Diagram** 

Smart Library System 

+-------------------------+ 

Student 

Login 

Search Books 

View Books 

Reserve Book 

Cancel Reservation 

View Borrow History 

View Notifications 

Librarian 

Login 

Create Book Update Book 

Delete Book 

Generate QR 

Scan QR 

Borrow Book 

Return Book Manage Shelves Manage Categories View Reports 

# **155. Main Use Cases** 

# **UC-01 Login** 

Actor 

Student / Librarian 

Description 

Authenticate using Google OAuth. 

Result 

JWT Token issued. 

# **UC-02 Search Book** 

Actor 

Student 

Description 

Search books by: 

- Title 

- Author 

- ISBN 

- Category 

# **UC-03 Borrow Book** 

Actor 

Librarian 

Description 

Borrow a book after scanning its QR code. 

Preconditions 

- User exists 

- Book available 

- Borrow limit not exceeded 

# Postconditions 

- Borrow record created 

- Book marked BORROWED 

- RabbitMQ event published 

# **UC-04 Return Book** 

Actor 

Librarian 

Description 

Return a borrowed book. 

Postconditions 

- Return date stored 

- Book AVAILABLE 

- Notification event published 

# **UC-05 Reserve Book** 

Actor 

Student 

Description 

Reserve a currently unavailable book. 

Postconditions 

Reservation queue updated. 

# **UC-06 Receive Notification** 

Actor 

Student 

Description 

Receive notification when reserved book becomes available. 

# **156. Activity Diagram – Borrow Book** 

Start 

↓ 

Scan QR 

↓ 

Retrieve Book 

↓ 

Book Available? 

│ 

`├` ── No 

│      ↓ 

│  Show Error 

│ 

└── Yes 

↓ 

Validate Student 

↓ 

Save Borrow Record 

↓ 

Update Status 

↓ 

Publish Event 

↓ 

Finish 

# **157. Activity Diagram – Return Book** 

Start 

↓ 

Scan QR 

↓ 

Find Borrow Record 

↓ 

Update Return Date 

↓ 

Book Available 

↓ 

Publish Event 

↓ 

Check Reservations 

↓ 

# Notify Student 

↓ 

Finish 

# **158. State Diagram – Book** 

AVAILABLE 

↓ 

# BORROWED 

↓ 

RETURNED 

↓ 

AVAILABLE 

- ↓ 

# RESERVED 

↓ 

BORROWED 

↓ 

AVAILABLE 

Additional states: 

LOST 

MAINTENANCE 

# **159. State Diagram – Reservation** 

WAITING 

↓ 

READY_FOR_PICKUP 

↓ 

COMPLETED 

Alternative paths 

WAITING 

↓ 

# CANCELLED 

or 

# WAITING 

↓ 

# EXPIRED 

# **160. Team Responsibilities** 

# **Member 1** 

# **Book Service** 

Responsible for: 

- Book CRUD 

- Category CRUD 

- QR Generation 

- Search 

- Pagination 

- Filtering 

- Statistics 

Estimated workload 

≈35% 

**Member 2** 

# **User Service** 

Responsible for: 

- Google OAuth 

- JWT 

- User CRUD 

- Shelf CRUD 

- Roles 

- Security 

Estimated workload 

≈30% 

# **Member 3** 

# **Borrow Service** 

Responsible for: 

- Borrow 

- Return 

- Reservation 

- RabbitMQ 

- Notification Service 

- Scheduled Jobs 

Estimated workload 

≈35% 

# **161. Git Branch Strategy** 

main 

│ 

develop 

`├` ── feature/book-service 

`├` ── feature/user-service 

- `├` ── feature/borrow-service 

- `├` ── feature/frontend 

- `├` ── feature/security 

└── hotfix/* 

Workflow: 

1. Create a feature branch from develop. 

2. Commit changes regularly. 

3. Open a Pull Request to develop. 

4. Test and review. 

5. Merge into main for releases. 

# **162. Suggested Development Roadmap** 

# **Phase 1** 

Project Setup 

- Create repositories 

- Configure Spring Boot 

- Configure MySQL 

- Configure Gateway 

# **Phase 2** 

Authentication 

- Google OAuth 

- JWT 

- Roles 

# **Phase 3** 

Book Service 

- CRUD 

- Categories 

- QR Generation 

# **Phase 4** 

Borrow Service 

- Borrow 

- Return 

- Reservations 

# **Phase 5** 

RabbitMQ 

- Producer 

- Consumer 

- Notifications 

# **Phase 6** 

# Frontend 

- Login 

- Dashboard 

- Book Search 

- Borrow Screen 

- Reservation Screen 

# **Phase 7** 

# Testing 

- Unit Testing 

- Integration Testing 

- API Testing 

# **Phase 8** 

# Deployment 

- Docker 

- Docker Compose 

- Final Presentation 

# **163. Testing Checklist** 

# **Authentication** 

- Google Login 

- JWT Generation 

- Authorization 

# **Book Service** 

- Create Book 

- Update Book 

- Delete Book 

- Search 

- QR Generation 

# **User Service** 

- Create User 

- Update User 

- Role Validation 

# **Borrow Service** 

- Borrow Book 

- Return Book 

- Reservation Queue 

# **RabbitMQ** 

- Publish Events 

- Consume Events 

- Notification Delivery 

# **164. Future Enhancements** 

The system can be extended with: 

- Mobile application (Android/iOS) 

- Email notifications 

- SMS notifications 

- Fine calculation and online payment 

- RFID integration 

- Barcode scanner support 

- AI-powered book recommendations 

- Voice search 

- Analytics dashboard 

- Multi-library support 

- Multi-language interface 

- Digital eBook lending 

- Self-service kiosk 

- Library attendance tracking 

# **165. Risks and Mitigation** 

**Risk Mitigation** RabbitMQ unavailable Configure retry and dead-letter queues Database failure Regular backups and transaction management Invalid JWT Token validation and expiration checks Duplicate borrow requests Idempotency checks QR code damage Regenerate QR from Book ID Unauthorized access Role-based authorization and HTTPS 

# **166. Success Criteria** 

The project will be considered successful if: 

- Users can authenticate with Google OAuth. 

- Librarians can manage books and shelves. 

- Students can search and reserve books. 

- Books can be borrowed and returned using QR codes. 

- RabbitMQ successfully processes notification events. 

- JWT-secured APIs protect all restricted endpoints. 

- Swagger documents all REST APIs. 

- Docker Compose starts the complete application. 

- The system demonstrates independent microservices with separate databases. 

# **167. Project Summary** 

The Smart Library Management System combines **Spring Boot Microservices** , **Google OAuth 2.0** , **JWT Authentication** , **RabbitMQ** , **QR Code technology** , and **RESTful APIs** to deliver a scalable, secure, and maintainable library management platform. 

The architecture follows modern software engineering practices such as: 

- Microservice architecture 

- Database-per-service 

- Event-driven communication 

- Layered design 

- REST API standards 

- Role-based security 

- Containerized deployment 

This design is suitable for both a university project and as a strong foundation for future realworld enhancements. 

# **168. Frontend Architecture** 

# **Technology Stack** 

Recommended: 

- React 19 

- TypeScript 

- Vite 

- React Router 

- Axios 

- Material UI (or Tailwind CSS) 

- React Query (optional) 

Project Structure 

frontend 

│ 

`├` ── src 

│ `├` ── api 

│ `├` ── assets 

│ `├` ── components 

│ `├` ── contexts 

│ `├` ── hooks 

│ `├` ── layouts 

│ `├` ── pages 

│ `├` ── routes 

│ `├` ── services 

│ `├` ── utils 

│ `├` ── App.tsx 

│   └── main.tsx 

│ 

`├` ── public 

└── package.json 

# **169. Frontend Pages** 

# **Public Pages** 

- Login 

# **Student Pages** 

- Dashboard 

- Search Books 

- Book Details 

- My Borrowed Books 

- My Reservations 

- Notifications 

- Profile 

# **Librarian Pages** 

- Dashboard 

- Books 

- Categories 

- Shelves 

- Borrow Book 

- Return Book 

- Reservation Queue 

- Reports 

- QR Scanner 

# **170. Dashboard Design** 

# **Student Dashboard** 

Cards 

Borrowed Books 

Reserved Books 

Notifications 

Available Books 

Recent Activity 

Borrow History 

Reservations 

Recent Notifications 

# **Librarian Dashboard** 

Cards 

Total Books 

Borrowed Books 

Available Books 

Reservations 

Overdue Books 

Students 

Charts 

Most Borrowed Books 

Category Distribution 

Monthly Borrow Statistics 

# **171. QR Scanner Screen** 

Workflow 

Open Camera 

↓ 

Scan QR 

↓ 

Read BOOK-1001 

↓ 

Call API 

↓ 

# Display Book 

↓ 

Borrow / Return 

Recommended Libraries 

- html5-qrcode 

- zxing-js 

# **172. API Naming Standards** 

Resources should use plural nouns. 

Examples 

GET /api/books 

POST /api/books 

GET /api/books/{id} 

PUT /api/books/{id} 

DELETE /api/books/{id} 

Avoid 

- /getBook 

- /createBook 

# /deleteBook 

# **173. REST Best Practices** 

- Stateless APIs 

- JSON request/response 

- HTTP status codes 

- Resource-based URLs 

- Version APIs 

- Validate inputs 

- Use DTOs 

- Pagination for collections 

# **174. Pagination Response** 

Example 

{ 

"content":[ 

{ 

"id":1001, 

"title":"Clean Code" 

} 

], 

"page":0, 

"size":10, 

"totalPages":5, 

"totalElements":48 

} 

# **175. Search and Filtering** 

Example 

GET /api/books?title=java 

GET /api/books?author=martin 

GET /api/books?status=AVAILABLE 

GET /api/books?category=Programming 

GET /api/books?page=0&size=10 

GET /api/books?sort=title,asc 

Combined Example 

GET /api/books?category=Programming&status=AVAILABLE&page=0&size=10&sort=title,asc 

# **176. Folder Structure (Backend)** 

smart-library-management-system 

api-gateway/ 

book-service/ 

user-service/ 

borrow-service/ 

notification-service/ 

common-library/ 

docker/ 

docs/ 

postman/ 

scripts/ Each service contains config 

controller 

dto 

entity 

repository 

service 

exception 

security 

mapper 

util 

# **177. Git Repository Structure** 

main 

develop feature/book feature/users feature/security feature/borrow feature/rabbitmq 

feature/frontend release/v1.0 

hotfix/* Commit Message Examples feat: add borrow API 

fix: reservation validation 

docs: update API specification 

refactor: improve QR generation 

test: add book service tests 

# **178. Recommended Timeline** 

# **Week 1** 

- Setup repositories 

- Configure Spring Boot 

- Configure MySQL 

- Setup Gateway 

# **Week 2** 

- Google OAuth 

- JWT 

- User Service 

# **Week 3** 

- Book Service 

- Category CRUD 

- Shelf CRUD 

- QR Generation 

# **Week 4** 

- Borrow Service 

- Reservation System 

# **Week 5** 

- RabbitMQ 

- Notification Service 

# **Week 6** 

- React Frontend 

- Integration 

- Testing 

# **179. API Testing** 

Use Postman Collection 

Collections 

Authentication 

Books 

Categories 

Shelves 

Users 

Borrow 

Reservations 

Notifications 

# **180. Unit Testing** 

Framework 

- JUnit 5 

- Mockito 

Coverage 

Book Service 

- Create 

- Update 

- Delete 

- Search 

User Service 

- Login 

- JWT 

- Validation 

Borrow Service 

- Borrow 

- Return 

- Reservation 

# **181. Integration Testing** 

Verify 

- Database 

- RabbitMQ 

- Gateway Routing 

- JWT Authentication 

- OAuth Login 

- Service Communication 

# **182. Deployment Steps** 

Clone Repository 

↓ 

Configure Environment Variables 

# ↓ 

Start MySQL 

# ↓ 

Start RabbitMQ 

# ↓ 

Run Docker Compose 

↓ 

Gateway Starts 

↓ 

Services Register 

↓ 

Frontend Connects 

↓ 

System Ready 

# **183. Docker Compose Services** 

api-gateway 

book-service 

user-service 

borrow-service 

# notification-service 

# rabbitmq 

mysql 

# **184. Performance Goals** 

|**Metric**|**Target**|
|---|---|
|Login|<2 sec|
|Book Search|<1 sec|
|QR Scan|<2 sec|
|Borrow Book|<3 sec|
|Return Book|<3 sec|



Notification Processing <5 sec 

# **185. Security Checklist** 

- HTTPS Enabled 

- JWT Authentication 

- Google OAuth 2.0 

- Passwordless Login 

- Input Validation 

- SQL Injection Protection (JPA Parameter Binding) 

- CORS Configuration 

- CSRF Configuration (if applicable) 

- Secure Environment Variables 

- Role-Based Access Control 

# **186. Presentation Demo Flow** 

A suggested demonstration sequence for your project presentation: 

1. User logs in with Google. 

2. Librarian adds a new book. 

3. QR code is generated automatically. 

4. Student searches for the new book. 

5. Librarian scans the QR code and borrows the book. 

6. Another student reserves the borrowed book. 

7. Librarian returns the book. 

8. RabbitMQ publishes a BookReturnedEvent. 

9. Notification Service receives the event. 

10. Student receives a notification that the reserved book is available. 

This demonstrates authentication, CRUD operations, QR scanning, reservations, event-driven messaging, and notifications in a single workflow. 

# **187. Evaluation Mapping** 

# **Assignment Requirement Implementation** 

|Spring Boot|Microservices|
|---|---|
|REST APIs|CRUD Endpoints|
|Google OAuth|User Service|
|RabbitMQ|Event Messaging|
|Search|Book APIs|
|Filtering|Book APIs|



# **Assignment Requirement Implementation** 

Sorting Book APIs Pagination Spring Data Pageable Authentication JWT + OAuth Documentation Swagger/OpenAPI Docker Docker Compose Version Control Git + GitHub 

# **188. Potential Viva Questions** 

1. Why did you choose a microservice architecture instead of a monolith? 

2. Why use RabbitMQ instead of direct API calls? 

3. Why does each service have its own database? 

4. Why is Google OAuth more secure than traditional username/password authentication? 

5. Why does the QR code contain only the Book ID instead of all book information? 

6. What happens if RabbitMQ is temporarily unavailable? 

7. How is JWT validated? 

8. How do you prevent unauthorized access? 

9. Why use DTOs instead of returning entities directly? 

10. How would you scale the system for multiple libraries? 

# **189. Future Enhancements** 

- Fine calculation and online payments 

- Email and SMS notifications 

- RFID-based book tracking 

- Barcode scanner integration 

- AI-powered book recommendations 

- OCR support for ISBN recognition 

- Mobile application (Android/iOS) 

- Digital eBook lending 

- Multi-branch library support 

- Real-time analytics dashboard 

- Self-service borrowing kiosks 

- Integration with university student information systems 

# **190. Conclusion** 

The Smart Library Management System demonstrates a modern enterprise software architecture using: 

- Spring Boot Microservices 

- Spring Cloud Gateway 

- Google OAuth 2.0 

- JWT Authentication 

- RabbitMQ Event-Driven Communication 

- MySQL 

- QR Code Integration 

- Docker 

- RESTful APIs 

- Swagger/OpenAPI 

- React Frontend 

The project satisfies the assignment requirements while following industry best practices for scalability, maintainability, security, and modularity. It also provides a strong foundation for future expansion into a production-grade library management platform. 

