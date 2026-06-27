# Medlink Hospital Management System (HMS) — Backend

Backend REST API built with **Node.js (Express)** and **MongoDB (Mongoose)** for managing hospital operations: authentication, doctors, departments, patients, appointments, queues, and invoices.

---

## Features

- JWT Authentication (access + refresh tokens)
- Role-based authorization:
  - `admin`
  - `doctor`
  - `receptionist`
  - `patient`
- Patient appointment booking flow with status workflow:
  - `pending_approval` → `scheduled` → `waiting` → `withDoctor` → `completed`
- Doctor queue management per day (stored in `Queue`)
- Audit logging (`ActivityLog`) for key actions
- Health reports upload support (middleware + Cloudinary config available)
- OTP-based password reset via email
- Admin analytics endpoints (revenue, appointments stats, overview)
- Seed script for demo data and test accounts

---

## Tech Stack

- Node.js
- Express
- MongoDB + Mongoose
- JWT (`jsonwebtoken`)
- Validation (`joi` + custom validate middleware)
- Email (`nodemailer`)
- File upload: `multer` + Cloudinary integration

---

## Requirements

- Node.js 18+ (recommended)
- MongoDB instance
- Environment variables (see next section)

---

## Environment Variables (.env)

Create a `.env` file at the project root with the following keys (names inferred from code):

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_access_jwt_secret
JWT_REFRESH_SECRET=your_refresh_jwt_secret

# Email (Gmail is used in src/utils/sendEmail.js)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password

# Optional: Cloudinary (if using upload features)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

> ملاحظة: `sendEmail.js` يطبع قيم البيئة في الكونسول أثناء التشغيل (قد يظهر `EMAIL_USER` وكتابة طول كلمة المرور).

---

## Project Setup

### Install dependencies

```bash
npm install
```

### Run in development

```bash
npm run dev
```

### Run in production

```bash
npm start
```

### Seed demo data

```bash
npm run seed
```

The seed will:

- Clear all collections
- Insert demo users/doctors/patients/departments
- Insert sample appointments/queues/invoices
- Insert counters for ID generation
- Print demo credentials into the console

---

## API Base URL

All endpoints are under:

- `http://localhost:<PORT>/api`

Healthcheck:

- `GET /api/health`

---

## Authentication & Authorization

### Headers

Protected endpoints require:

- `Authorization: Bearer <accessToken>`

Access rules:

- `verifyToken` validates JWT and checks `user.status === 'active'`
- `authorize(...roles)` enforces role permissions

### Auth Endpoints

Base: `/api/auth`

- `POST /register`
- `POST /login`
- `POST /refresh-token`
- `POST /logout`
- `GET /me`
- `PUT /me`
- `PUT /change-password`
- `POST /forgot-password` (sends OTP)
- `POST /verify-otp`
- `PUT /reset-password`

---

## Admin APIs

Base: `/api/admin`

Protected by:

- `verifyToken`
- `authorize('admin')`

Endpoints (high level):

### Approvals

- `GET /pending-accounts`
- `PATCH /accounts/:id/approve`
- `PATCH /accounts/:id/reject`

### Manage Accounts

- `POST /doctors`
- `POST /receptionists`
- `GET /users`
- `PUT /users/:id`
- `DELETE /users/:id` (suspends)

### Analytics

- `GET /stats/overview`
- `GET /stats/patients-by-age`
- `GET /stats/patients-by-dept`
- `GET /stats/revenue?year=YYYY`
- `GET /stats/appointments`
- `GET /stats/doctors-schedule`

### Schedules & Reports

- `GET /doctors/schedule`

### Logs

- `GET /reports`
- `GET /activity`

### Profiles & Management

- `GET /patients/:id`
- `GET /doctors/:id`
- `GET /receptionists/:id`
- `PUT /patients/:id`
- `PUT /doctors/:id`
- `GET /appointments`
- `GET /patients`

---

## Doctor APIs

Base: `/api/doctors`

- `GET /` (list doctors)

### My Doctor Profile (role: doctor)

- `GET /me`
- `PUT /me`
- `GET /me/schedule`
- `PUT /me/schedule`
- `GET /me/stats`
- `GET /me/activity`

### Appointments

- `GET /appointments/today`
- `GET /appointments`
- `GET /appointments/:id`

### Queue

- `GET /queue`
- `PATCH /queue/:appointmentId/status` (waiting → withDoctor → completed)

### Patients

- `GET /patients/:id`
- `GET /patients/:id/appointments`

Medical actions:

- `POST /patients/:id/medications`
- `PUT /patients/:id/medications/:medId`
- `POST /patients/:id/notes`
- `PUT /patients/:id/notes/:noteId`
- `PUT /patients/:id/vitals`
- `POST /patients/:id/health-reports` (upload + save)

### Public profile

- `GET /:id` (doctor public profile)

---

## Receptionist APIs

Base: `/api/receptionist`

Protected by:

- `verifyToken`
- `authorize('receptionist')`

Endpoints (high level):

### Dashboard

- `GET /stats`

### Patients

- `GET /patients`
- `POST /patients`
- `GET /patients/:id`

### Appointments

- `GET /appointments`
- `POST /appointments`
- `PUT /appointments/:id`
- `PATCH /appointments/:id/cancel`

### Queue

- `GET /queue` (all queues today)
- `GET /queue/:doctorId`
- `PATCH /queue/:appointmentId/checkin`
- `PATCH /queue/:appointmentId/status`

### Invoices

- `GET /invoices`
- `POST /invoices`
- `GET /invoices/:id`
- `PATCH /invoices/:id/status`

### Booking requests workflow

- `GET /booking-requests`
- `PATCH /booking-requests/:id/approve`
- `PATCH /booking-requests/:id/reject`

### Today summary

- `GET /today`

---

## Patient APIs

Base: `/api/patients`

Protected by:

- `verifyToken`
- `authorize('patient')`

Endpoints:

- `GET /me`
- `PUT /me`
- `GET /me/vitals`
- `GET /me/medications`
- `GET /me/medical-info`
- `GET /me/notes`
- `GET /me/health-reports`
- `GET /me/appointments`
- `GET /me/appointments/:id`
- `POST /me/appointments` (booking request)

---

## Departments APIs

Base: `/api/departments`

- `GET /` (list departments)
- `GET /:id` (department details)

Protected by:

- `verifyToken` (no role restriction at router level)

---

## Data Models (Overview)

- `User`: auth + role + status + refresh token + OTP reset fields
- `Patient`: patient clinical info linked to `User`
- `Doctor`: doctor profile, schedule, KPIs
- `Department`: department data, head of department, doctors list
- `Appointment`: appointment core fields + status workflow + invoice link
- `Queue`: per-doctor daily queue entries
- `Invoice`: billing details linked to patient/appointment
- `ActivityLog`: audit trail

---

## Seed Demo Accounts (Printed in Console)

During `npm run seed`, the script prints credentials for:

- Admin
- 4 Doctors
- 2 Receptionists
- 9 Patients (+ 1 pending)

The exact values are shown in terminal output when you run the seed command.

---

## Notes / Implementation Details

- Validation:
  - Uses Joi schemas with `src/middlewares/validate.js`
- Errors:
  - Centralized in `src/middlewares/errorHandler.js`
- Audit:
  - `src/middlewares/auditLog.js` writes to `ActivityLog` and also pushes logs inside `Patient` document when `targetModel === 'Patient'`.

---

## Scripts

From `package.json`:

- `npm start` → `node src/server.js`
- `npm run dev` → `nodemon src/server.js`
- `npm run seed` → `node src/seed.js`

---

## License

ISC
