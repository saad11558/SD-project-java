<<<<<<< HEAD
# DriveEase – Driving School Management System

**Project ID:** 79  
**Domain:** Transport and Travel  

DriveEase is a full-stack commercial SaaS platform for managing a modern driving school across **Car** and **Two-Wheeler** curricula. It connects a **React.js + Tailwind CSS** frontend with a **Java Spring Boot** REST API secured by **Spring Security + JWT**, backed by a **MySQL** database.

---

## Project Structure

```text
driveease/
├── backend/                 # Java Spring Boot 3.4.3 REST API + Spring Security (JWT) + JPA
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/driveease/
│       │   ├── config/      # SecurityConfig, GlobalExceptionHandler, DataSeeder
│       │   ├── controller/  # Auth, Dashboard, Learner, Instructor, Course, Lesson, Payment, Notification
│       │   ├── dto/         # Validated Java record DTOs
│       │   ├── entity/      # JPA entities & enums
│       │   ├── exception/   # ResourceNotFound, Conflict, BadRequest exceptions
│       │   ├── repository/  # Spring Data JPA repositories + double-booking overlap queries
│       │   ├── security/    # JwtService, JwtAuthenticationFilter, UserPrincipal
│       │   └── service/     # Business logic & notifications
│       └── test/java/com/driveease/
├── database/
│   ├── schema.sql           # Complete MySQL relational schema
│   └── seed.sql             # Realistic sample data (courses, instructors, learners, lessons, payments)
├── frontend/                # React 18 + Vite + Tailwind CSS + Recharts + Lucide Icons
│   ├── package.json
│   ├── tailwind.config.js
│   └── src/
│       ├── api/             # Axios client with JWT interceptor
│       ├── components/      # SaaS Sidebar Layout, Modal, StatusBadge
│       ├── context/         # AuthContext, ToastContext
│       └── pages/           # Landing, Login, Register, AdminDashboard, Learners, Instructors,
│                            # Lessons, Courses, Payments, LearnerPortal, InstructorPortal
└── README.md
```

---

## Key Features & Modules

1. **Admin Dashboard (`/dashboard`)**: KPI cards for learners, instructors, lessons, bookings, collected revenue, and pending dues, plus interactive **Recharts** monthly revenue and lesson-status charts.
2. **Learner Management (`/learners`)**: Full CRUD, search by name/email/permit, filter by status & vehicle type, course & instructor assignment, and automatic progress tracking.
3. **Instructor Management (`/instructors`)**: Full CRUD, specialization (`CAR`, `TWO_WHEELER`, `BOTH`), experience, shift hours, vehicle assignments, and availability status (`AVAILABLE`, `ON_DUTY`, `ON_LEAVE`).
4. **Lesson Management (`/lessons`)**: Schedule, book, reschedule, cancel, and evaluate lessons with **server-side double-booking prevention** for both instructors and learners.
5. **Course Management (`/courses`)**: Manage Beginner & Advanced Car and Two-Wheeler courses with hours, sessions, and tuition fees.
6. **Payment Management (`/payments`)**: Record tuition & installment payments, track pending balances, filter by status, and view receipts.
7. **Learner Portal (`/learner-portal`)**: Self-service registration & login, view progress bar, browse instructors, book conflict-free lessons, view coach feedback/scores, and track payments.
8. **Instructor Portal (`/instructor-portal`)**: Toggle live availability, review daily & upcoming schedules, track assigned learners, and submit lesson completion scores & notes.

---

## Demo Accounts (Pre-Seeded)

All demo accounts share the password: **`Password123!`**

| Role | Email | Portal |
| :--- | :--- | :--- |
| **Admin** | `admin@driveease.com` | `/dashboard` |
| **Instructor** | `marcus.vance@driveease.com` | `/instructor-portal` |
| **Learner** | `sophia.chen@driveease.com` | `/learner-portal` |

---

## Prerequisites

- **Java JDK 21+** (tested with JDK 25 / JetBrains Runtime)
- **Apache Maven 3.9+** (or IntelliJ IDEA bundled Maven)
- **MySQL 8.0+ / MariaDB** (e.g., XAMPP MySQL on `localhost:3306`)
- **Node.js 18+ & npm** (for running the React frontend)

---

## Local Setup & Run Instructions

### 1. Start MySQL & Initialize Database
Start MySQL (e.g., via XAMPP Control Panel or `C:\xampp\mysql\bin\mysqld.exe`).

Optionally load the schema & sample SQL manually:
```bash
mysql -u root < database/schema.sql
mysql -u root < database/seed.sql
```
> **Note:** Spring Boot also creates `driveease_db` automatically (`createDatabaseIfNotExist=true`), updates tables via Hibernate, and runs `DataSeeder` if the `users` table is empty.

Default DB connection settings in `backend/src/main/resources/application.properties`:
- URL: `jdbc:mysql://localhost:3306/driveease_db`
- Username: `root` (override with `DB_USERNAME`)
- Password: empty by default for XAMPP (override with `DB_PASSWORD`)

### 2. Run the Spring Boot Backend
```bash
cd backend
mvn spring-boot:run
```
*(If using IntelliJ's bundled Maven on Windows PowerShell:)*
```powershell
$env:JAVA_HOME = "C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.3\jbr"
& "C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.3\plugins\maven-plugin\lib\maven3\bin\mvn.cmd" spring-boot:run
```
The API server starts at **`http://localhost:8080`**.

### 3. Run the React + Tailwind Frontend
```bash
cd frontend
npm install
npm run dev
```
The web application starts at **`http://localhost:5173`**.

---

## Running Backend Tests
```bash
cd backend
mvn test
```
Tests run against an in-memory H2 database in MySQL compatibility mode and verify JWT login, role-based access control, learner registration, and instructor double-booking conflict prevention.
=======
# SD-project-java
>>>>>>> e20684e54249c113da2dd8524e1d624d21933343
