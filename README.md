# INFNOVA Internship Applicant Management API

A robust, maintainable, and fully documented NestJS RESTful API designed for managing internship applications for INFNOVA Technologies.

---

## 📋 Quick Start Guide for INFNOVA Evaluators

Dear INFNOVA Engineering Team,

Thank you for reviewing this submission for the **Backend Internship Practical Challenge**. To test and evaluate this API locally in under 2 minutes, follow these simple steps:

### 1. Environment & Setup
```bash
# Clone the repository (if not already local) and install dependencies
npm install

# Create environment configuration file from template
cp .env.example .env
```

### 2. Database Migration & Seeding
```bash
# Push Prisma schema to local SQLite database (dev.db)
npx prisma db push

# Seed default administrator credentials and sample candidate data
npx prisma db seed
```

### 3. Run the Application
```bash
# Start server in development mode
npm run start:dev
```
- **API Base URL**: `http://localhost:3000`
- **Swagger OpenAPI Docs**: `http://localhost:3000/api/docs`

### 4. Evaluator Login Credentials
Use the seeded administrator account to authenticate requests via Swagger or curl/Postman:
- **Email**: `admin@infnova.tech`
- **Password**: `AdminPassword123!`

### 5. Automated Verification Commands
```bash
# Run unit test suite (6/6 suites passed, 20 unit tests)
npm test

# Run E2E integration test suite (17/17 endpoints and business rules tested)
npm run test:e2e

# Run linter check (0 errors)
npm run lint

# Production build verification
npm run build
```

---

## Table of Contents
- [Technologies Used](#technologies-used)
- [Architecture Overview](#architecture-overview)
- [Features & Business Rules](#features--business-rules)
- [API Documentation (Swagger)](#api-documentation-swagger)
- [Prerequisites & Environment Setup](#prerequisites--environment-setup)
- [Database Migrations & Seeding](#database-migrations--seeding)
- [Running the Application](#running-the-application)
- [Authentication Instructions](#authentication-instructions)
- [Testing](#testing)
- [Assumptions & Known Limitations](#assumptions--known-limitations)

---

## Technologies Used

- **Framework**: NestJS (v11) with TypeScript
- **Database & ORM**: SQLite & Prisma ORM (v6)
- **Authentication**: JWT (JSON Web Tokens) with `@nestjs/jwt` & `passport-jwt`
- **Security**: `bcrypt` for password hashing
- **Validation**: `class-validator` and `class-transformer` with global `ValidationPipe`
- **API Documentation**: OpenAPI / Swagger (`@nestjs/swagger`)
- **Testing**: Jest & Supertest (Unit and E2E Testing)

---

## Architecture Overview

The project adheres strictly to official NestJS architectural patterns and conventions:

```
src/
├── app.module.ts              # Main application module
├── main.ts                    # Entry point (Pipes, CORS, Swagger setup)
├── prisma/                    # Database connection service
│   ├── prisma.module.ts
│   └── prisma.service.ts
├── auth/                      # Authentication & Admin authorization
│   ├── auth.controller.ts     # POST /api/auth/login, GET /api/auth/me
│   ├── auth.service.ts        # Admin validation & JWT generation
│   ├── dto/                   # Login validation DTO
│   ├── guards/                # JwtAuthGuard for route security
│   └── strategies/            # Passport JWT strategy
├── applicants/                # Internship Applicant Domain
│   ├── applicants.controller.ts # CRUD & Business Rule endpoints
│   ├── applicants.service.ts  # Business logic & soft delete
│   └── dto/                   # Create, Update, Query, Status, Notes DTOs
└── dashboard/                 # Analytics Reporting Domain
    ├── dashboard.controller.ts# GET /api/dashboard/summary
    └── dashboard.service.ts   # Aggregated applicant metrics
```

---

## Features & Business Rules

### Endpoints Supported

| Method | Endpoint | Description | Protected |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticate administrator and receive JWT token | No |
| `GET` | `/api/auth/me` | Fetch active administrator profile | Yes |
| `POST` | `/api/applicants` | Register a new applicant | Yes |
| `GET` | `/api/applicants` | Retrieve paginated, searched, filtered, and sorted applicants list | Yes |
| `GET` | `/api/applicants/:id` | View single active applicant by ID | Yes |
| `PATCH` | `/api/applicants/:id` | Update applicant name, email, or track | Yes |
| `DELETE` | `/api/applicants/:id` | Soft-delete an applicant | Yes |
| `PATCH` | `/api/applicants/:id/status` | Update applicant application status | Yes |
| `PATCH` | `/api/applicants/:id/notes` | Add or update internal administrative notes | Yes |
| `GET` | `/api/dashboard/summary` | Retrieve dashboard summary statistics | Yes |

### Business Rules Enforced
1. **Unique Email**: Applicant email addresses must be unique (attempts return `409 Conflict`).
2. **Notes Character Limit**: Internal notes must not exceed **1,000 characters** (validated via DTO and service layer).
3. **Status State Machine**: An applicant **cannot move directly from `Rejected` to `Accepted`** (attempts return `400 Bad Request`).
4. **Applicant Statuses Supported**: `Pending`, `Shortlisted`, `Accepted`, `Rejected`.
5. **Internship Tracks Supported**: `Frontend Development`, `Backend Development`, `Mobile Development`, `UI/UX Design`, `Data Analytics`.
6. **Soft Delete Isolation**: Deleted applicants have a `deletedAt` timestamp set. They do not appear in normal list queries, return `404 Not Found` when requested individually, and are excluded from dashboard summary statistics.
7. **Authentication Guard**: Only authenticated administrators carrying a valid JWT Bearer token can create, view, update, soft-delete applicants, or access dashboard summary metrics.

---

## API Documentation (Swagger)

Interactive Swagger UI documentation is available out-of-the-box.

- **Swagger UI URL**: `http://localhost:3000/api/docs`
- **OpenAPI JSON Spec**: `http://localhost:3000/api/docs-json`

### Step-by-Step Instructions to Test via Swagger UI:
1. Start the server (`npm run start:dev`) and navigate to `http://localhost:3000/api/docs` in your browser.
2. Expand the `POST /api/auth/login` endpoint under **Authentication**, click **Try it out**, and submit credentials:
   ```json
   {
     "email": "admin@infnova.tech",
     "password": "AdminPassword123!"
   }
   ```
3. Copy the returned `access_token` string from the JSON response.
4. Scroll to the top right of the Swagger UI page and click the **Authorize 🔓** button.
5. Paste your token into the Value text box and click **Authorize**.
6. All protected routes (`/api/applicants` and `/api/dashboard/summary`) can now be tested directly in your browser.

---

## Prerequisites & Environment Setup

### 1. Requirements
- **Node.js**: `^18.0.0` or `>=20.0.0`
- **npm**: `>=9.0.0`

### 2. Environment Configuration
Copy the example environment file:
```bash
cp .env.example .env
```
Ensure `.env` contains:
```env
PORT=3000
DATABASE_URL="file:./dev.db"
JWT_SECRET="super-secret-key-change-this-in-production"
JWT_EXPIRATION="24h"
NODE_ENV="development"
```

---

## Database Migrations & Seeding

### 1. Push Database Schema (SQLite)
```bash
npx prisma db push
```

### 2. Seed Database
Execute the seed script to populate the default administrator and sample applicants:
```bash
npx prisma db seed
```

**Default Admin Credentials**:
- **Email**: `admin@infnova.tech`
- **Password**: `AdminPassword123!`

---

## Running the Application

### Development Mode
```bash
npm run start:dev
```

### Production Build & Execution
```bash
npm run build
npm run start:prod
```

The server will be available at `http://localhost:3000`.

---

## Authentication Instructions

1. Obtain a JWT bearer token by sending a POST request:
   ```http
   POST /api/auth/login
   Content-Type: application/json

   {
     "email": "admin@infnova.tech",
     "password": "AdminPassword123!"
   }
   ```
2. Copy the `access_token` from the JSON response.
3. Include the token in subsequent HTTP requests inside the `Authorization` header:
   ```http
   Authorization: Bearer <your_access_token>
   ```

---

## Testing

### Unit Tests
Run all unit tests covering controllers and services:
```bash
npm test
```

### End-to-End (E2E) Integration Tests
Run integration tests covering full HTTP request lifecycles, auth guards, business rules, soft delete, and dashboard summary calculations:
```bash
npm run test:e2e
```

### Code Formatting & Linting
```bash
npm run lint
```

---

## Walkthrough & Verification Artifact
For details on technical architecture, design decisions, and test output verification, view:
- [walkthrough.md](file:///home/yordanos/.gemini/antigravity-ide/brain/8c23c9d4-abc0-4644-b110-1cbe767d5cd8/walkthrough.md)

---

## Assumptions & Known Limitations

1. **Database engine**: SQLite is used for simplicity and ease of zero-config local evaluation. To transition to PostgreSQL or MySQL, update `provider` in `prisma/schema.prisma` and adjust `DATABASE_URL` in `.env`.
2. **Single Admin Role**: All authenticated users possess administrator privileges. If multi-role administrative access is required in the future, a `role` field can be added to the `Admin` model along with a `@Roles()` decorator.
3. **Soft-Deleted Email Reuse**: Currently, email uniqueness applies globally across the database table to maintain record consistency.
