# MediSlot Clinic Appointment Booking System (SET B)

## Setup & Run Instructions
1. **MongoDB Setup:** Start local MongoDB (`mongodb://127.0.0.1:27017/medislot`) and configure `backend/.env` using `backend/.env.example`.
2. **Backend (`node server.js` / `npm start`):**
   ```bash
   cd backend
   npm install
   npm run seed
   npm start
   ```
   Backend runs on `http://localhost:5000`.
3. **Frontend (React + Vite):**
   ```bash
   cd frontend
   npm install
   # Copy .env.example to .env with VITE_API_URL=http://localhost:5000
   npm run dev
   ```

## Richardson Maturity Model (Task 3)
This API reaches **Level 2** of the Richardson Maturity Model because it models distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`), uses standard HTTP verbs (`GET`, `POST`, `PATCH`) for semantics, and returns accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`) without HATEOAS hypermedia links.

## Task 2: Lazy Loading Bundle Measurement
| Build Stage | Main JS Bundle (`index-*.js`) | Separate `DoctorPanel` Chunk |
|---|---|---|
| Before `React.lazy` | [INSERT_BEFORE_KB] kB | None |
| After `React.lazy` | [INSERT_AFTER_KB] kB | [INSERT_CHUNK_KB] kB |

## Task 5(b): Cache Response-Time Evidence (`GET /api/v1/doctors`)
| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | [ms] | [ms] |
| 2 | [ms] | [ms] |
| 3 | [ms] | [ms] |
| **Average** | **[avg] ms** | **[avg] ms** |

*Interpretation:* Cache hits eliminate the MongoDB network query and BSON deserialization, serving the doctor list directly from Node.js heap memory in significantly less time.

## Task 5(d): Scaling Analysis (3 Backend Instances Behind Load Balancer)
Running 3 instances breaks `node-cache` because each instance has an isolated heap, causing stale reads when one instance invalidates its local key. The in-process `EventEmitter` only triggers listeners within the same process, and concurrent `findOne` slot-clash checks across instances create a race condition allowing double-bookings. To preserve stateless service design, replace `node-cache` with shared **Redis**, replace `EventEmitter` with a message broker (**BullMQ/Redis** or **RabbitMQ**), and enforce slot uniqueness at the database layer with a **MongoDB partial unique index** (`{ doctorId: 1, date: 1, timeSlot: 1 }` where `status != 'cancelled'`).
