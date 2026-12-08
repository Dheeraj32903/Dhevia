# Dhevia — Event Management System (Backend)

A layered Spring Boot 4 / Java 21 REST API for the **Dhevia** event management and ticket booking platform, backed by MySQL 8 and secured with stateless JWT authentication and Role-Based Access Control (RBAC).

---

## Architecture & Package Structure

```text
com.klef.sdb
├── configuration   # SecurityConfig (JWT + RBAC + CORS), SwaggerConfig, DataInitializer
├── controller      # REST Controllers: Auth, Admin, EventManager, User, Event, Booking
├── dto             # Validated Request & Response DTOs (Bean Validation + Jackson)
├── entity          # JPA Entities: Admin, EventManager, User, Event, Booking, BookingStatus
├── exception       # Custom Exceptions & GlobalExceptionHandler (@RestControllerAdvice)
├── mapper          # DtoMapper (centralized Entity <-> DTO conversion)
├── repository      # Spring Data JPA Repositories with JOIN FETCH & Pessimistic Locking
├── security        # JwtUtil, JwtAuthenticationFilter, UserPrincipal, SecurityUtils
└── service         # Service Interfaces & Implementations (@Transactional boundaries)
```

---

## Key Engineering Highlights

1. **Unified Stateless JWT Authentication (`/auth/login`, `/auth/google`)**
   - Single login endpoint resolves credentials across `Admin`, `EventManager`, and `User` entities using BCrypt password verification (`BCryptPasswordEncoder`) and issues an HMAC-SHA256 signed JWT containing `id`, `email`, `role`, and `name`.
   - `JwtAuthenticationFilter` (`OncePerRequestFilter`) validates the `Bearer` token per request and populates `SecurityContextHolder` without server-side HTTP sessions.

2. **Role-Based Access Control & Resource Isolation**
   - `SecurityConfig` restricts routes by role (`ROLE_ADMIN`, `ROLE_EVENT_MANAGER`, `ROLE_USER`).
   - `SecurityUtils` enforces ownership checks so customers can only view/cancel their own bookings and organizers can only manage their own events and attendee lists.

3. **Concurrency-Safe Ticket Booking (`PESSIMISTIC_WRITE`)**
   - `BookingServiceImpl.saveBooking()` acquires a database row-level lock (`SELECT ... FOR UPDATE` via `@Lock(LockModeType.PESSIMISTIC_WRITE)` in `EventRepository.findByIdWithLock`) before deducting `availableSeats`.
   - Ticket totals are computed authoritatively on the backend (`event.getPrice() * quantity`).
   - Cancellations soft-mark bookings as `CANCELLED` and restore seats under the same pessimistic lock.

4. **Post-Commit Email Dispatch & N+1 Prevention**
   - `TransactionSynchronizationManager` triggers booking confirmation emails (`EmailServiceImpl`) only after the database transaction commits, and catches mail errors so SMTP failures never roll back a confirmed booking.
   - Repository queries use `JOIN FETCH` (`findAllWithManager`, `findAllWithDetails`, `findByEventIdIn`) to avoid N+1 query overhead.

---

## API Overview

| Module | Base Path | Key Endpoints |
| :--- | :--- | :--- |
| **Auth** | `/auth` | `POST /login`, `POST /google` |
| **Events** | `/event` | `GET /displayall`, `GET /display/{id}`, `GET /search`, `POST /add`, `PUT /update/{id}`, `DELETE /delete/{id}` |
| **Bookings** | `/booking` | `POST /add`, `GET /displaybyuser`, `GET /displaybyevent`, `PUT /update/{id}`, `DELETE /delete/{id}` |
| **Event Manager** | `/eventmanager` | `POST /add`, `GET /display/{id}`, `PUT /update/{id}`, `GET /events/{managerId}`, `GET /displaybookedcustomers` |
| **Customer** | `/user` | `POST /add`, `GET /display/{id}`, `PUT /update/{id}`, `DELETE /delete/{id}` |
| **Admin** | `/admin` | `GET /statistics`, `GET /recent-bookings`, `GET /users`, `PUT /users/{id}/status`, `GET /manager/displayall`, `POST /manager/add` |

Interactive Swagger UI is available at `/swagger-ui.html` and health checks at `/actuator/health`.
