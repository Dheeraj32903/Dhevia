# Dhevia — Full-Stack Event Management & Ticket Booking Platform

**Dhevia** is a full-stack event discovery, organizer management, and ticket booking platform built with **Spring Boot 4 (Java 21)**, **React 19 (Vite + Tailwind CSS)**, and **MySQL 8**.

---

## Repository Structure

```text
.
├── EventManagementProject/   # Spring Boot REST API (JWT Auth, RBAC, JPA/MySQL, Email, Swagger)
└── frontend/                 # React 19 + Vite SPA (Customer, Event Manager & Admin Portals)
```

---

## Key Features

- **Unified Stateless JWT Authentication (`/auth/login`, `/auth/google`)**: Authenticates Administrators, Event Managers, and Customers via BCrypt verification and issues HS256-signed JWTs.
- **Role-Based Access Control (RBAC) & Ownership Isolation**:
  - **Admin**: Platform overview statistics, customer activation/deactivation, organizer onboarding, event & booking moderation.
  - **Event Manager**: Create/update/delete own events, track booked attendees and ticket revenue.
  - **Customer**: Browse/search events, book tickets, view booking confirmations, and cancel bookings.
- **Concurrency-Safe Ticket Booking**: Pessimistic row locking (`SELECT ... FOR UPDATE`) prevents seat overselling under concurrent load, while ticket totals are computed server-side.
- **Post-Commit Email Notifications**: Dispatches HTML booking confirmations after DB transaction commit without blocking or rolling back successful bookings on SMTP failure.

---

## Local Setup

### 1. Backend (`EventManagementProject`)
- Requires **Java 21**, **Maven** (or `./mvnw`), and **MySQL 8** running on `localhost:3306`.
- Configure optional environment variables (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD`, `FRONTEND_URL`).
```bash
cd EventManagementProject
./mvnw spring-boot:run
```
- Backend runs on `http://localhost:2005`
- Swagger UI: `http://localhost:2005/swagger-ui.html`
- Health Check: `http://localhost:2005/actuator/health`

### 2. Frontend (`frontend`)
- Requires **Node.js 18+**.
```bash
cd frontend
npm install
npm run dev
```
- Frontend runs on `http://localhost:5173`
