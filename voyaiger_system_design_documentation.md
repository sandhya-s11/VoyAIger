# VoyAIger System Design Documentation

This document provides a complete technical specification, architectural overview, and design diagrams for the VoyAIger application based on the repository structure.

---

## 1. Complete Details About the Application

**Application Name:** VoyAIger
**What it does:** VoyAIger is a comprehensive, intelligent travel management and booking platform. It allows users to plan detailed trips, search and book live flights and hotels with dynamic pricing, and manage their itineraries. It provides a highly interactive and seamless experience for travelers and administrative capabilities for platform managers.

**Key Features:**
- **Secure Access:** JWT-based authentication and authorization system with role-based access control (User and Admin).
- **Trip Planning:** Custom trip creation including destination selection, budget allocation, travel type, and dynamic daily itinerary management.
- **Live GDS (Global Distribution System) Simulation:** Dynamic fetching of live flights and hotels using a custom pricing algorithm that simulates real-world scarcity, delays, and dynamic availability.
- **Integrated Booking Engine:** Complete booking workflows for accommodations and transport, including embedded passenger details and automated invoice generation.
- **Interactive UI:** Responsive maps (Leaflet), dynamic charts (Recharts), and fluid micro-animations (Framer Motion).

**Technology Stack:**
- **Frontend (Client):** React 19, Vite, TailwindCSS (v4), Framer Motion, React Router v7, React-Leaflet, Axios.
- **Backend (Server):** Java 17, Spring Boot 3.2.3, Spring Security (JWT), Spring Data JPA, Lombok.
- **Database:** PostgreSQL (Relational Database).
- **Architecture:** Client-Server pattern with RESTful API communication.

---

## 2. Objective of this App

The primary objective of VoyAIger is to simplify and modernize the travel planning experience by consolidating trip organization, live booking (flights/hotels), and itinerary management into a single, responsive platform. It aims to provide dynamic, real-time insights to help users make cost-effective travel decisions while offering a highly premium, visually engaging user interface.

---

## 3. System Requirements and Specifications

**Hardware Requirements (Server Deployment):**
- **CPU:** 2 Cores (Minimum) / 4 Cores (Recommended)
- **RAM:** 4GB (Minimum) / 8GB (Recommended)
- **Storage:** 20GB SSD for OS, application files, and relational database growth.

**Software Specifications:**
- **Operating System:** Linux (Ubuntu/Debian) or Windows Server for backend deployment.
- **Java Environment:** JDK 17 or higher.
- **Node Environment:** Node.js v18+ (for frontend build process).
- **Database Server:** PostgreSQL 14 or higher.
- **Build Tools:** Maven (Backend), npm/yarn (Frontend Vite build).

---

## 4. Functional Requirements

1. **User Account Management:** The system must allow users to register, log in securely, and update their profiles.
2. **Search and Discovery:** Users must be able to search for live flights and hotels based on dynamic criteria (dates, origin, destination).
3. **Trip Organization:** Users must be able to create, read, update, and delete (CRUD) custom trips, setting budgets and itineraries.
4. **Booking Processing:** The system must process bookings securely, generate unique booking reference IDs (`bookingId`), and store associated passenger and payment details.
5. **Dynamic Pricing Engine:** The backend must dynamically adjust prices for live flights and hotels based on an internal scarcity algorithm.
6. **Admin Oversight:** Administrators must have a dedicated dashboard to view platform analytics and manage user/booking entities.

---

## 5. Non-Functional Requirements

1. **Security:** Passwords must be hashed using BCrypt. All API endpoints (except public auth routes) must be secured using stateless JWT authentication.
2. **Performance:** Core API response times should be under 500ms. Live GDS simulated calls should purposely introduce realistic API latency (800ms - 2000ms).
3. **Scalability:** The backend must remain stateless (via JWT tokens instead of server sessions) to support easy horizontal scaling.
4. **Usability:** The frontend must be fully responsive across mobile, tablet, and desktop viewports.
5. **Reliability:** The PostgreSQL database must ensure ACID compliance, especially for booking transactions.

---

## 6. Low Level Design

### 6.1 Entity Design and Domain Model (Core Classes)
The domain model is built using JPA/Hibernate entities:
- **`User`:** Represents platform users. Fields: `id`, `name`, `email`, `password`, `role`, `phone`, `bio`, `avatar`, `createdAt`, `updatedAt`.
- **`Trip`:** Represents a planned vacation. Fields: `id`, `user` (ManyToOne), `destination`, `days`, `budget`, `travelType`, `travelers`, `itinerary` (ElementCollection of `TripItineraryItem`).
- **`Booking`:** Represents a finalized transaction. Fields: `id`, `user` (ManyToOne), `bookingType`, `amount`, `bookingId`, `status`, `paymentId`, `invoiceId`, `bookingDetails` (Embedded), `passengerDetails` (Embedded).

### 6.2 Service Layer and Business Logic
- **`AuthService / UserDetailsServiceImpl`:** Manages user registration logic, BCrypt password hashing, and interfaces with `JwtUtils` for token generation and validation.
- **`LiveTravelService`:** Contains the complex business logic mimicking a Global Distribution System. It generates dynamic times, uses a dynamic pricing algorithm reflecting real-world scarcity (`basePrice * scarcityMultiplier`), and manages random availability.
- **`BookingService`:** Processes incoming bookings, validates passenger details, and generates unique transaction/invoice IDs.

### 6.3 Repository Layer
Utilizes Spring Data JPA for data access, reducing boilerplate code:
- **`UserRepository`:** Extends `JpaRepository<User, Long>`
- **`TripRepository`:** Extends `JpaRepository<Trip, Long>`
- **`BookingRepository`:** Extends `JpaRepository<Booking, Long>`

---

## 7. Diagrams

### 7.1 System Architecture Diagram
```mermaid
graph TD
    Client[React 19 Frontend Vite] -->|REST API over HTTP/CORS| API_Gateway[Spring Boot Controllers]
    API_Gateway -->|JWT Validation| Security[Spring Security / Auth Filter]
    Security --> ServiceLayer[Service Layer LiveTravel, Booking, Trip]
    ServiceLayer --> Repositories[Spring Data JPA Repositories]
    Repositories -->|Hibernate / JDBC| DB[(PostgreSQL Database)]
    ServiceLayer -.->|Simulates| ExternalGDS[Live Flight/Hotel GDS]
    
    classDef client fill:#61dafb,stroke:#333,stroke-width:2px;
    classDef backend fill:#6db33f,stroke:#333,stroke-width:2px;
    classDef database fill:#336791,stroke:#333,stroke-width:2px,color:#fff;
    
    class Client client;
    class API_Gateway,Security,ServiceLayer,Repositories backend;
    class DB database;
```

### 7.2 Entity-Relationship (ER) Diagram
```mermaid
erDiagram
    USERS ||--o{ TRIPS : creates
    USERS ||--o{ BOOKINGS : makes
    USERS {
        Long id PK
        String name
        String email
        String password
        String role
        String phone
        Instant createdAt
    }
    TRIPS {
        Long id PK
        Long user_id FK
        String destination
        Integer days
        Double budget
        String travelType
    }
    TRIP_ITINERARY {
        Long trip_id FK
        String activity
        String time
    }
    BOOKINGS {
        Long id PK
        Long user_id FK
        String bookingType
        Double amount
        String bookingId
        String status
        String passenger_name
        String passenger_email
    }
    
    TRIPS ||--o{ TRIP_ITINERARY : contains
```

### 7.3 System Flow Diagram (Booking Flow)
```mermaid
sequenceDiagram
    participant User
    participant ReactUI
    participant LiveTravelService
    participant BookingController
    participant Database

    User->>ReactUI: Searches for Flights (Origin to Dest)
    ReactUI->>LiveTravelService: GET /api/travel/live/flights
    LiveTravelService-->>LiveTravelService: Calculate dynamic pricing & latency
    LiveTravelService-->>ReactUI: Return JSON (Flights list)
    User->>ReactUI: Selects Flight & Enters Passenger Info
    User->>ReactUI: Clicks "Book Now"
    ReactUI->>BookingController: POST /api/bookings (with JWT)
    BookingController->>BookingController: Validate Token & Payload
    BookingController->>Database: Save Booking Entity
    Database-->>BookingController: Return Saved Entity (ID generated)
    BookingController-->>ReactUI: 200 OK (Booking Confirmed)
    ReactUI-->>User: Displays Success & Invoice
```

### 7.4 Use Case Diagram
```mermaid
usecaseDiagram
    actor RegularUser
    actor Admin

    package "VoyAIger Platform" {
        usecase "Register/Login" as UC1
        usecase "Search Live Flights/Hotels" as UC2
        usecase "Plan a Trip" as UC3
        usecase "Make a Booking" as UC4
        usecase "View Booking History" as UC5
        usecase "Manage Users" as UC6
        usecase "View Platform Analytics" as UC7
    }

    RegularUser --> UC1
    RegularUser --> UC2
    RegularUser --> UC3
    RegularUser --> UC4
    RegularUser --> UC5

    Admin --> UC1
    Admin --> UC6
    Admin --> UC7
```

### 7.5 Activity Diagram (Trip Planning)
```mermaid
stateDiagram-v2
    [*] --> Dashboard
    Dashboard --> CreateTrip : Click "New Trip"
    CreateTrip --> InputDetails : Enter Destination, Days, Budget
    InputDetails --> ValidateForm
    ValidateForm --> InputDetails : Invalid Data
    ValidateForm --> SaveTrip : Valid Data
    SaveTrip --> GenerateItinerary : API Call Success
    GenerateItinerary --> ViewTripDetails
    ViewTripDetails --> [*]
```

### 7.6 Package Diagram (Backend)
```mermaid
graph TD
    subgraph com.voyaiger
        Controller[com.voyaiger.controller]
        Service[com.voyaiger.service]
        Repository[com.voyaiger.repository]
        Model[com.voyaiger.model]
        Security[com.voyaiger.security]
        Config[com.voyaiger.config]
        DTO[com.voyaiger.dto]
    end

    Controller --> Service
    Controller --> DTO
    Service --> Repository
    Service --> Model
    Repository --> Model
    Security --> Config
    Security --> Model
```

---

## 8. Database Design

### Schema Definition (PostgreSQL DDL)

**Table: users**
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    phone VARCHAR(50),
    bio TEXT,
    avatar TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Table: trips**
```sql
CREATE TABLE trips (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    destination VARCHAR(255) NOT NULL,
    days INT NOT NULL,
    budget DECIMAL(10,2) NOT NULL,
    travel_type VARCHAR(100) NOT NULL,
    travelers INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Table: bookings**
```sql
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    booking_type VARCHAR(100) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    booking_id VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(50) DEFAULT 'confirmed',
    payment_id VARCHAR(100),
    invoice_id VARCHAR(100),
    passenger_name VARCHAR(255),
    passenger_email VARCHAR(255),
    passenger_phone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Example Data

**users Table:**
| id | name | email | password (bcrypt) | role |
|----|------|-------|-------------------|------|
| 1 | Jane Doe | jane@example.com | $2a$10$xyz... | user |
| 2 | Admin Setup | admin@voyaiger.com | $2a$10$abc... | admin |

**trips Table:**
| id | user_id | destination | days | budget | travel_type | travelers |
|----|---------|-------------|------|--------|-------------|-----------|
| 1 | 1 | Paris, France | 7 | 2500.00 | Leisure | 2 |
| 2 | 1 | Tokyo, Japan | 10 | 4000.00 | Adventure | 1 |

**bookings Table:**
| id | user_id | booking_type | amount | booking_id | status | passenger_name |
|----|---------|--------------|--------|------------|-----------|----------------|
| 1 | 1 | FLIGHT | 850.50 | VYG-FL-901 | confirmed | Jane Doe |
| 2 | 1 | HOTEL | 1200.00 | VYG-HT-442 | confirmed | Jane Doe |
