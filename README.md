# Academic ERP – Fee Details Management (Use Case 6.2: CRUD Fee Details)

A full-stack web application where an **employee of the Accounts department** signs in with Google and **creates, reads, updates and deletes fee details of students**. A fee can be added **to one student separately** or **to a whole domain** (it is then added to every student of that domain). Students sign in with a separate Google account and can **view their own fee details** (read-only).

> **Stack:** React (Vite) + Axios + React Router · Spring Boot 3 (Java 17) + Spring Security + Google OAuth 2.0 + Spring Data JPA · MySQL 8

---

## Table of Contents
1. [Project introduction](#1-project-introduction)
2. [Project objective](#2-project-objective)
3. [Assigned use case 6.2](#3-assigned-use-case-62)
4. [Technologies used](#4-technologies-used)
5. [System architecture](#5-system-architecture)
6. [Project folder structure](#6-project-folder-structure)
7. [Database design and relationships](#7-database-design-and-relationships)
8. [Main application features](#8-main-application-features)
9. [REST API endpoints](#9-rest-api-endpoints)
10. [Google OAuth configuration](#10-google-oauth-configuration)
11. [Admin and Student roles](#11-admin-and-student-roles)
12. [Database setup](#12-database-setup)
13. [Backend setup](#13-backend-setup)
14. [Frontend setup](#14-frontend-setup)
15. [How to run the entire application](#15-how-to-run-the-entire-application)
16. [Sample login information and sample data](#16-sample-login-information-and-sample-data)
17. [Business rules and fee statuses](#17-business-rules-and-fee-statuses)
18. [Common errors and troubleshooting](#18-common-errors-and-troubleshooting)
19. [Future enhancements](#19-future-enhancements)
- [Appendix A – Demo test scenarios (normal, exception, OAuth/RBAC)](#appendix-a--demo-test-scenarios)
- [Appendix B – Where to change the code](#appendix-b--where-to-change-the-code-for-a-new-or-modified-feature)

The viva explanations are in **`documentation/VIVA_GUIDE.md`**. The database deliverable is **`documentation/Database_Design.pdf`**.

---

## 1. Project introduction
Academic ERP is a university management system. This mini-project implements one module of its **Accounts** section: the accounts department maintains the fee details of every student. The project is built for the CSE513B Enterprise Software Development course.

## 2. Project objective
- Let an accounts employee **log in with Google** (ADMIN role).
- **Create** a fee for one student, or for **all students of a domain** in one step.
- **Read** fees: per student, all fees with filters, and per domain fee.
- **Update** a student's fee, or a domain fee for all its students at once.
- **Delete** a fee or a domain fee, but never one that has already been paid towards.
- Let students (normal users) **view only their own** fee details.
- Handle every error cleanly. Expected errors never return HTTP 500.

## 3. Assigned use case 6.2
> *"Allow the employee of accounts department to login and create, read, update and delete fee details of a student. That included adding fee to student separately as well as to a certain domain (it would be added to all students of that particular domain)."*

| Requirement | Where it is implemented |
|---|---|
| Accounts employee login | Google OAuth 2.0 + role `ADMIN` in the `users` table |
| **C**reate fee for one student | `POST /api/admin/fees` → *Add Student Fee* page |
| Create fee for a **domain** (all its students) | `POST /api/admin/domain-fees` → *Domain Fees → Add Fee to a Domain* |
| **R**ead fee details | `GET /api/admin/fees`, `GET /api/admin/domain-fees/{id}` → *Students*, *All Fees*, *Domain Fees* pages |
| **U**pdate fee | `PUT /api/admin/fees/{id}` and `PUT /api/admin/domain-fees/{id}` |
| **D**elete fee | `DELETE /api/admin/fees/{id}` and `DELETE /api/admin/domain-fees/{id}` |
| Admin + Normal user roles | ADMIN (accounts employee) and STUDENT (views own fees) |

## 4. Technologies used
| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18, JavaScript, HTML, CSS | UI built from small reusable components |
| Frontend | Vite (needs Node.js) | Dev server that compiles JSX and proxies `/api` to the backend. Node.js is only a development tool here; it is not a backend. |
| Frontend | React Router 6 | Page navigation |
| Frontend | Axios | HTTP calls (GET, POST, PUT, DELETE) to the REST API |
| Backend | Java 17, Spring Boot 3.5, Maven | Main backend framework and build tool |
| Backend | Spring Web | REST controllers, embedded Tomcat |
| Backend | Spring Data JPA (Hibernate) | Java objects ↔ MySQL tables |
| Backend | Spring Security + OAuth2 Client | Google login, sessions, RBAC, CSRF |
| Backend | Bean Validation | `@NotNull`, `@Positive` on request data |
| Database | MySQL 8 | Relational database |

## 5. System architecture

```
 Browser (React on :5173)               Spring Boot (:8080)                          MySQL (:3306)
 ┌───────────────────────┐ /api/* Axios ┌─────────────────────────────────┐  JDBC  ┌───────────────────┐
 │ Pages & components    │ ───────────▶ │ Security filter (login? role?)  │ ─────▶ │ academic_erp_fees │
 │ AuthContext (who am I)│  via Vite    │ Controller → HTTP in/out        │        │ users, domains    │
 │ erpApi.js (all calls) │  proxy       │ Service    → business rules     │ ◀───── │ students          │
 └──────────┬────────────┘ ◀── JSON ─── │ Repository → SQL via JPA        │        │ domain_fees, fees │
            │ "Login with Google"       │ Entity / DTO / Exception        │        │ payments          │
            ▼                           └─────────────────────────────────┘        └───────────────────┘
 ┌──────────────────────┐
 │ Google OAuth 2.0     │
 └──────────────────────┘
```

**Request flow example (adding a fee to a domain):**
1. The accounts employee fills in the *Add Fee to a Domain* form. React sends `axios.post('/api/admin/domain-fees', {...})`. Axios also adds the CSRF token header.
2. Spring Security checks the login and the `ADMIN` role.
3. `DomainFeeController` validates the JSON (`@Valid`) and calls `DomainFeeService.createDomainFee()`.
4. The service checks the rules: the domain exists and has students, the dates are valid, and there are no duplicates. It then saves one `domain_fees` row and **one `fees` row per student**, all in **one transaction**.
5. The response (the domain fee with every student's fee) is returned as JSON, and React opens the details page.

## 6. Project folder structure

```
Academic-ERP-6.2/
├── README.md
├── database/
│   ├── create_tables.sql        ← 1. database + tables + primary keys
│   ├── alter_tables.sql         ← 2. foreign keys, UNIQUE, CHECK, indexes
│   └── insert_data.sql          ← 3. sample data (edit the 2 Gmail addresses first!)
├── documentation/
│   ├── Database_Design.pdf      ← Deliverable #2
│   └── VIVA_GUIDE.md
├── backend/
│   ├── pom.xml
│   ├── env.sh.example           ← template for secrets (copy to env.sh)
│   └── src/main/
│       ├── resources/application.properties
│       └── java/com/academicerp/
│           ├── AcademicErpApplication.java
│           ├── config/      SecurityConfig, CustomOAuth2UserService, AppUserPrincipal,
│           │                OAuth2LoginSuccessHandler, OAuth2LoginFailureHandler, SecurityErrorHandler
│           ├── controller/  AuthController, StudentController, AdminController,
│           │                FeeController, DomainFeeController
│           ├── service/     FeeService, DomainFeeService, StudentService, DomainService
│           ├── repository/  UserRepository, DomainRepository, StudentRepository,
│           │                FeeRepository, DomainFeeRepository
│           ├── entity/      User, Domain, Student, DomainFee, Fee, Payment,
│           │                Role, FeeType, FeeStatus, PaymentMode
│           ├── dto/         FeeRequest, DomainFeeRequest, FeeDto, DomainFeeDto, DomainFeeDetailsDto, ...
│           └── exception/   GlobalExceptionHandler, ErrorResponse, ResourceNotFoundException,
│                            BadRequestException, DuplicateResourceException
└── frontend/
    ├── package.json, vite.config.js, index.html
    └── src/
        ├── main.jsx, App.jsx (routes), index.css, config.js
        ├── api/         axiosClient.js, erpApi.js (every API call)
        ├── context/     AuthContext.jsx
        ├── hooks/       useFeeDelete.js (shared delete logic)
        ├── utils/       format.js, errors.js
        ├── components/  Layout, Sidebar, Navbar, ProtectedRoute, FeeTable, ConfirmDialog,
        │                DeleteFeeDialog, StatCard, StatusBadge, PageHeader, ErrorMessage, SuccessMessage, Loading
        └── pages/
            ├── LoginPage.jsx, NotFoundPage.jsx
            ├── student/ StudentDashboard, MyFees
            └── admin/   AdminDashboard, StudentList, StudentFees, AllFees, FeeForm,
                         DomainFees, DomainFeeForm, DomainFeeDetails
```

## 7. Database design and relationships

| Table | Purpose | Key points |
|---|---|---|
| `users` | Everyone who can log in | `email` UNIQUE; `role` = `ADMIN` (accounts employee) or `STUDENT` |
| `domains` | Programmes (M.Tech CSE, …) | `code`, `name` UNIQUE |
| `students` | Student profile | `user_id` FK + UNIQUE (1-to-1), `roll_number` UNIQUE, `domain_id` FK |
| `domain_fees` | A fee added to a whole domain | `domain_id` FK; UNIQUE(`domain_id`, `description`, `due_date`) |
| `fees` | One fee of one student | `student_id` FK; **`domain_fee_id` nullable FK**; UNIQUE(`student_id`, `description`, `due_date`) |
| `payments` | Instalments paid (from Use Case 6.1) | Read-only here; they decide whether a fee may be reduced or deleted |

```
users 1 ── 0..1 students N ── 1 domains 1 ── N domain_fees
                   1                               0..1
                   │                                │
                   N                                N
                  fees ─────────────────────────────┘
                   1
                   N
                payments
```

**How "add fee to a domain" is stored:** one row in `domain_fees`, plus one row in `fees` for every student of the domain, each with `domain_fee_id` pointing to it.
- A fee added to one student individually has `domain_fee_id = NULL`.
- Each student's row is a real, independent fee. It can be edited (e.g. a scholarship discount) or paid separately. `domain_fee_id` lets the whole group be updated or deleted together.

Money is `DECIMAL(10,2)` / `BigDecimal`. Total paid, balance and status are **calculated**, not stored.

## 8. Main application features

**Accounts employee (ADMIN)**
- **Dashboard:** students, fee records, total billed, collected and outstanding amounts, and fees by status.
- **Students:** search by roll number or name, filter by domain, and see fee totals per student.
- **Student Fees page:** all fees of one student, with **Add / Edit / Delete**.
- **All Fees:** every fee with filters (domain, type, status, text), and **Edit / Delete**.
- **Add / Edit Student Fee** form (fee type, description, amount, bill date, due date).
- **Domain Fees:** list domain-wide fees with students charged and the amount collected. **Add** a fee to a domain (shows how many students will get it), **View** every student's copy, **Edit** (applied to all its students), and **Delete** (removed from all its students).
- Confirmation pop-up before every delete.

**Student (normal user)**
- Dashboard: name, roll number, domain, total fees, paid, outstanding, paid/unpaid count.
- **My Fee Details:** read-only list with status filter, showing whether each fee was charged to the whole domain or individually.

## 9. REST API endpoints

| Method | URL | Role | Description |
|---|---|---|---|
| GET | `/oauth2/authorization/google` | public | Starts Google login |
| GET | `/api/auth/me` | logged in | Current user `{userId, email, fullName, role}` |
| POST | `/api/auth/logout` | logged in | Ends the session |
| GET | `/api/student/profile` | STUDENT | Own profile |
| GET | `/api/student/dashboard` | STUDENT | Own fee summary |
| GET | `/api/student/fees` | STUDENT | Own fees (read-only) |
| GET | `/api/admin/dashboard` | ADMIN | Totals |
| GET | `/api/admin/domains` | ADMIN | Domains with student counts |
| GET | `/api/admin/students?search=&domainId=` | ADMIN | Students (filters optional) |
| GET | `/api/admin/students/{studentId}` | ADMIN | One student |
| GET | `/api/admin/fees?studentId=&domainId=` | ADMIN | **Read** fees (filters optional) |
| GET | `/api/admin/fees/{feeId}` | ADMIN | Read one fee |
| POST | `/api/admin/fees` | ADMIN | **Create** a fee for one student → 201 |
| PUT | `/api/admin/fees/{feeId}` | ADMIN | **Update** a fee |
| DELETE | `/api/admin/fees/{feeId}` | ADMIN | **Delete** a fee |
| GET | `/api/admin/domain-fees` | ADMIN | Read all domain fees |
| GET | `/api/admin/domain-fees/{id}` | ADMIN | Read one domain fee + every student's fee |
| POST | `/api/admin/domain-fees` | ADMIN | **Create** for all students of a domain → 201 |
| PUT | `/api/admin/domain-fees/{id}` | ADMIN | **Update** for all its students |
| DELETE | `/api/admin/domain-fees/{id}` | ADMIN | **Delete** from all its students |

Request body for a single fee (`POST` / `PUT /api/admin/fees`):
```json
{ "studentId": 1, "feeType": "HOSTEL", "description": "Hostel Fee - Semester 2",
  "amount": 30000, "billDate": "2026-12-06", "dueDate": "2027-01-31" }
```
Request body for a domain fee (`POST` / `PUT /api/admin/domain-fees`):
```json
{ "domainId": 1, "feeType": "TUITION", "description": "Semester 3 Tuition Fee (Aug-Dec 2027)",
  "amount": 50000, "billDate": "2027-07-01", "dueDate": "2027-08-31" }
```
`feeType` is one of `TUITION, HOSTEL, MESS, EXAMINATION, LIBRARY, OTHER`.

Every error uses the same JSON:
```json
{ "timestamp": "...", "status": 409, "error": "Conflict",
  "message": "Fee 1001 cannot be deleted because 3 payment(s) have already been made towards it.",
  "path": "/api/admin/fees/1001", "fieldErrors": {} }
```

| Status | When |
|---|---|
| 200 / 201 | Success / created |
| 400 | Missing or invalid fields, amount ≤ 0, due date before bill date, amount below what was already paid, domain without students, wrong id format |
| 401 | Not logged in or session expired |
| 403 | Wrong role (student calling `/api/admin/**`) or missing CSRF token |
| 404 | Fee, domain fee, student or domain not found |
| 409 | Duplicate fee, or deleting a fee that has payments |
| 503 | MySQL is down |

## 10. Google OAuth configuration

You need **two Google (Gmail) accounts**: one for the **accounts employee (Admin)** and one for the **Student**. You can reuse the same Google Cloud OAuth client as the 6.3 project, because the redirect URI is identical.

1. Open **https://console.cloud.google.com/** → create or select a project (`Academic ERP`).
2. Go to **APIs & Services → OAuth consent screen** (or **Google Auth Platform**). Set the app name, support email and **External** audience, then save.
3. Under **Audience / Test users**, add **both** Gmail accounts, plus a third account if you want to show the "unregistered user" error.
4. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID → Web application**.
   - Authorized JavaScript origins: `http://localhost:5173`, `http://localhost:8080`
   - Authorized redirect URI: **`http://localhost:8080/login/oauth2/code/google`** (must match exactly)
5. Copy the Client ID and Client Secret into `backend/env.sh`:
```bash
cd ~/Academic-ERP-6.2/backend
cp env.sh.example env.sh
nano env.sh          # paste GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET; Ctrl+O, Enter, Ctrl+X
source env.sh
```
Secrets are read from environment variables (`${GOOGLE_CLIENT_ID}` in `application.properties`) and are never hard-coded.

**Login flow:** Login button → `localhost:8080/oauth2/authorization/google` → Google → `localhost:8080/login/oauth2/code/google` → `CustomOAuth2UserService` looks up the email in `users`:
- unknown email → `localhost:5173/login?error=unregistered_user`
- ADMIN → `/admin/dashboard`
- STUDENT → `/student/dashboard`

## 11. Admin and Student roles

| | ADMIN (Accounts employee) | STUDENT (Normal user) |
|---|---|---|
| Create / update / delete fees | ✓ (single student and whole domain) | ✗ (403) |
| Read fees | All students | **Only own** (student id taken from the session) |
| Pages | `/admin/*` | `/student/*` |
| APIs | `/api/admin/**` | `/api/student/**` |

The rules are in `SecurityConfig.java` (`hasRole("ADMIN")`, `hasRole("STUDENT")`). The role comes from the database, never from the browser. The React `ProtectedRoute` only hides pages; the backend enforces the rules.

## 12. Database setup
**Terminal 1** (any folder):
```bash
sudo apt update && sudo apt install -y mysql-server
sudo systemctl start mysql
sudo mysql
```
```sql
CREATE USER IF NOT EXISTS 'erp_user'@'localhost' IDENTIFIED BY 'erp_password';
GRANT ALL PRIVILEGES ON academic_erp_fees.* TO 'erp_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```
Put **your** two Gmail addresses into the seed data (replace the example addresses on the right):
```bash
cd ~/Academic-ERP-6.2
sed -i 's/your.admin.email@gmail.com/myadmin.account@gmail.com/'     database/insert_data.sql
sed -i 's/your.student.email@gmail.com/mystudent.account@gmail.com/' database/insert_data.sql
grep gmail database/insert_data.sql
```
Run the scripts **in order**:
```bash
sudo mysql < database/create_tables.sql
sudo mysql < database/alter_tables.sql
sudo mysql < database/insert_data.sql
```
Verify:
```bash
mysql -u erp_user -perp_password academic_erp_fees -e "SELECT COUNT(*) FROM users; SELECT COUNT(*) FROM fees; SELECT COUNT(*) FROM domain_fees; SELECT COUNT(*) FROM payments;"
```
Expected: 10 users, 23 fees, 7 domain fees, 15 payments.

> The database is `academic_erp_fees`, separate from the 6.3 project's `academic_erp`, so both projects can exist on the same machine.

## 13. Backend setup
**Terminal 2 – BACKEND:**
```bash
sudo apt install -y openjdk-17-jdk maven
java -version                     # must show 17
cd ~/Academic-ERP-6.2/backend
source env.sh
mvn spring-boot:run
```
Ready when you see `Started AcademicErpApplication`. Check: `curl -i http://localhost:8080/api/auth/me` → **401** JSON (correct, not logged in).

## 14. Frontend setup
**Terminal 3 – FRONTEND:**
```bash
# Node.js 20+ via nvm (only needed once)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install 20

cd ~/Academic-ERP-6.2/frontend
npm install
npm run dev
```
Ready when you see `Local: http://localhost:5173/`.

## 15. How to run the entire application
| Terminal | Folder | Command |
|---|---|---|
| 1 – Database | any | `sudo systemctl start mysql` |
| 2 – **Backend** | `~/Academic-ERP-6.2/backend` | `source env.sh && mvn spring-boot:run` |
| 3 – **Frontend** | `~/Academic-ERP-6.2/frontend` | `npm run dev` |

Open **http://localhost:5173**. Always use `localhost`, not `127.0.0.1`. Stop a server with **Ctrl + C**.

> Don't run the 6.3 and 6.2 backends at the same time: both use port 8080 and the frontends both use port 5173.

## 16. Sample login information and sample data

| user_id | Email (after your edit) | Role | Name |
|---|---|---|---|
| 1 | *your admin Gmail* | ADMIN (Accounts employee) | Accounts Officer |
| 2 | *your student Gmail* | STUDENT | Aarav Sharma (MT2025001, M.Tech CSE) |
| 3–10 | `@example.edu` (cannot log in) | STUDENT | Priya Nair, Rohan Verma, Sneha Iyer, Karan Mehta, Ananya Reddy, Vikram Rao, Meera Pillai, Arjun Das |

| Domain | Students | Domain fees in sample data |
|---|---|---|
| M.Tech CSE | 3 (Aarav, Priya, Rohan) | #101 Sem 1 Tuition (has payments), #102 Library & Lab (has payments), **#103 Sem 2 Tuition (no payments)** |
| iM.Tech CSE | 2 | #104 Sem 7 Tuition (has payments), #105 Exam Fee (no payments) |
| M.Tech ECE | 2 | #106 Sem 1 Tuition (has payments) |
| iM.Tech ECE | 2 | **#107 Sem 6 Tuition (no payments)** |
| **M.Sc Digital Society** | **0** | none (used to show the "domain has no students" error) |

Individual fees (no domain): 1018–1023, e.g. **#1019 "Library Late Return Fine" for Aarav, which has no payments and can be deleted**, and #1018 Hostel Fee for Aarav, which is paid and can't be deleted. All names are fictional.

## 17. Business rules and fee statuses

| Operation | Rule | Error |
|---|---|---|
| Any create/update | All fields required; amount > 0 (max 8 digits, 2 decimals); due date ≥ bill date | 400 |
| Create student fee | Student must exist; same student can't get the same description + due date twice | 404 / 409 |
| Create domain fee | Domain must exist **and have students**; the same domain fee can't be added twice; no student may already have that fee | 404 / 400 / 409 |
| Update student fee | Student can't be changed; **amount ≥ amount already paid**. If it came from a domain fee, it becomes *individual* | 400 / 409 |
| Update domain fee | Domain can't be changed; new amount ≥ what **every** student has paid; applied to all linked fees | 400 / 409 |
| Delete student fee | **Not allowed if it has payments** | 409 |
| Delete domain fee | **Not allowed if any student has paid**; otherwise removes all its student fees | 409 |

Status (calculated): `balance = amount − paid`. If balance = 0 → **PAID**; else if the due date has passed → **OVERDUE**; else if something was paid → **PARTIALLY PAID**; else **PENDING**.

## 18. Common errors and troubleshooting
| Problem | Fix |
|---|---|
| Google **redirect_uri_mismatch** | The redirect URI must be exactly `http://localhost:8080/login/oauth2/code/google` |
| Google **invalid_client** | Run `source env.sh` in the backend terminal and restart; check with `echo $GOOGLE_CLIENT_ID` |
| "Access blocked: app has not completed verification" | Add the Gmail as a **Test user** on the OAuth consent screen |
| Login page says "not registered" | The Gmail isn't in `users`: `sudo mysql academic_erp_fees -e "UPDATE users SET email='you@gmail.com' WHERE user_id=1;"` |
| Page keeps returning to Login | Use `http://localhost:5173`, not `127.0.0.1` |
| "Cannot reach the server" | The backend isn't running (Terminal 2) |
| `Access denied for user 'erp_user'` | Repeat the CREATE USER / GRANT in section 12 and check `DB_PASSWORD` in `env.sh` |
| `Unknown database 'academic_erp_fees'` | Run `create_tables.sql` first |
| HTTP 503 "database unavailable" | `sudo systemctl start mysql` |
| `Port 8080/5173 already in use` | Another project (e.g. 6.3) is running: stop it with Ctrl+C or `kill $(lsof -t -i:8080)` |
| PUT/DELETE gives 403 "security token" | Refresh the page (the CSRF cookie expired) |

## 19. Future enhancements
- When a new student joins a domain, offer to add the existing domain fees to them automatically.
- Bulk upload of fees from an Excel/CSV file.
- Scholarships and discounts as a separate record instead of editing the amount.
- An audit log of which accounts employee created, changed or deleted each fee.
- Online payment (Use Case 6.1) and receipts (Use Case 6.3) in the same app.
- Pagination for large fee lists, export to Excel, automated tests, and Docker deployment.

---

## Appendix A – Demo test scenarios

### Normal flow (log in with the **admin** Gmail)
| # | Steps | Expected result |
|---|---|---|
| 1 | Login with Google (admin) | Accounts Dashboard with totals; navbar badge **ADMIN · ACCOUNTS** |
| 2 | **Read:** Students → *Fees* for Aarav Sharma | 5 fees (3 domain fees + 2 individual) with Paid / Balance / Status |
| 3 | **Create (one student):** *+ Add Fee* → Hostel, "Hostel Fee - Semester 2", 30000, due 31-01-2027 | Back on Aarav's page: "Fee #… added." and the new row (Individual, PENDING) |
| 4 | **Update:** Edit that fee → amount 28000 → Save | "Fee #… updated." Amount changed |
| 5 | **Delete:** Delete fee **#1019** (Library fine) → confirm | "Fee 1019 was deleted." Row disappears |
| 6 | **Create for a domain:** Domain Fees → *+ Add Fee to a Domain* → M.Tech CSE (3 students), Tuition, "Semester 3 Tuition Fee (Aug-Dec 2027)", 50000, bill 01-07-2027, due 31-08-2027 | Details page: "Fee added to 3 student(s) of M.Tech CSE." with 3 student rows |
| 7 | **Update domain fee:** Edit **#107** (iM.Tech ECE) → amount 52000 | "Domain fee #107 updated for 2 student(s)"; both students show 52000 |
| 8 | **Delete domain fee:** Delete **#103** | "Domain fee 103 was deleted, together with 3 student fee(s)." |
| 9 | All Fees → filter by domain / type / status | The list narrows accordingly |
| 10 | Log out → login as the **student** → My Fee Details | Only Aarav's fees, read-only, including the new ones |

### Exception flow
| # | Steps | Expected result |
|---|---|---|
| 1 | Log in with an unregistered Gmail | Login page: "This Google account is not registered…" |
| 2 | Student opens `http://localhost:5173/admin/fees` and the API `http://localhost:5173/api/admin/fees` | Page: "Access denied (403)". API: 403 JSON |
| 3 | Add Fee to a Domain → **M.Sc Digital Society** | Form hint "This domain has no students"; on submit: 400 "Domain M.Sc Digital Society has no students…" |
| 4 | Add Fee to a Domain → M.Tech CSE with description "Semester 2 Tuition Fee (Jan-May 2027)" and due 31-01-2027 (same as #103) | 409 "…has already been added to M.Tech CSE." |
| 5 | Add a fee for Aarav: "Library Late Return Fine", due 31-12-2026 (before deleting #1019) | 409 "Student MT2025001 already has a fee…" |
| 6 | Any form: leave fields empty / amount **-500** / amount **0** / due date before bill date | Field messages / 400 "Amount must be greater than 0" / "Due date cannot be earlier than the bill date." |
| 7 | Edit fee **#1001** (Aarav paid 50,000) → amount 40000 | 400 "Amount cannot be less than the amount already paid (Rs. 50000.00)." |
| 8 | Delete fee **#1001** | 409 "Fee 1001 cannot be deleted because 3 payment(s) have already been made towards it." |
| 9 | Edit domain fee **#101** → amount 40000 | 400 "…less than what these students have already paid: MT2025001 (paid Rs. 50000.00), MT2025002 (paid Rs. 50000.00)." |
| 10 | Delete domain fee **#101** | 409 "Domain fee 101 cannot be deleted because 3 student(s) have already made payments towards it." |
| 11 | Open `/admin/fees/99999/edit`; API `/api/admin/fees/abc` | 404 "Fee 99999 was not found." / 400 "Invalid value 'abc' for feeId." |
| 12 | Stop MySQL (`sudo systemctl stop mysql`) and refresh | 503 "The database is currently unavailable." (start it again afterwards) |

### OAuth and RBAC demonstration
1. **Admin login** → Accounts Dashboard; the sidebar has Students, All Fees, Domain Fees and Add Student Fee.
2. **Student login** (use incognito for the second account) → Student Dashboard; the sidebar has only Dashboard and My Fee Details.
3. **Permissions:** the admin can create, read, update and delete fees for everyone; the student can only read their own.
4. **Restricted access:** student → `/api/admin/fees` gives **403**; logged out → `/api/student/fees` gives **401**.

## Appendix B – Where to change the code for a new or modified feature

| Step | Layer | File(s) |
|---|---|---|
| 1 | Database | `database/create_tables.sql`, `alter_tables.sql`, `insert_data.sql` |
| 2 | Entity | `entity/Fee.java`, `DomainFee.java`, … (`@Column` field) |
| 3 | Repository | `repository/*Repository.java` (new query method) |
| 4 | DTO | `dto/FeeRequest.java`, `FeeDto.java`, … |
| 5 | Service | `service/FeeService.java`, `DomainFeeService.java` (rules) |
| 6 | Controller | `controller/FeeController.java`, `DomainFeeController.java` (URL) |
| 7 | Security | `config/SecurityConfig.java` (which role may call it) |
| 8 | Errors | `exception/GlobalExceptionHandler.java` |
| 9 | Frontend API | `frontend/src/api/erpApi.js` |
| 10 | UI | `pages/admin/FeeForm.jsx`, `components/FeeTable.jsx`, `App.jsx` (route), `Sidebar.jsx` (menu) |
| 11 | Docs | `Database_Design.pdf`, this README |

Examples:
- **New fee type (e.g. TRANSPORT):** `FeeType.java`, the two CHECK constraints in `alter_tables.sql`, and `FEE_TYPES` in `utils/format.js`.
- **Allow deleting a paid fee:** remove the check in `FeeService.deleteFee()`. You would also need to delete its payments, which is not recommended.
- **Add a "remarks" field to fees:** `fees` table → `Fee.java` → `FeeRequest` / `FeeDto` → `FeeService.copyFields()` / `toFeeDto()` → `FeeForm.jsx` and `FeeTable.jsx`.
- **Apply domain fees to newly admitted students:** a new method in `DomainFeeService` and a button on `DomainFeeDetails.jsx`.
