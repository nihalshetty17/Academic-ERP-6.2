# Viva Guide – Academic ERP (Use Case 6.2: CRUD Fee Details)

Simple explanations of how each part works, with the files to point at during the viva.

---

## 1. How React communicates with Spring Boot
- React (Vite) runs on **localhost:5173**, Spring Boot on **localhost:8080**. React never talks to MySQL; it only calls REST URLs.
- `vite.config.js` **proxies** every `/api/...` request to port 8080, so the browser sees one address. There is no CORS setup, and the session cookie is sent automatically.
- The only direct call to 8080 is the **Login with Google** button (`/oauth2/authorization/google`), because Spring Security must start the Google redirect itself.

```
FeeForm.jsx → erpApi.createFee(body) → axios POST /api/admin/fees → Vite proxy → FeeController.createFee()
     ← navigate to student page ← 201 + JSON (FeeDto) ←──────────────────────────── FeeService.createFee()
```

## 2. How Axios works
- `api/axiosClient.js` creates one Axios instance: `baseURL: '/api'`, `withCredentials: true` (send the cookie), and the CSRF settings (copy the `XSRF-TOKEN` cookie into the `X-XSRF-TOKEN` header on POST, PUT and DELETE).
- `api/erpApi.js` lists every call: `axiosClient.get / post / put / delete`.
- `await` waits for the response. `response.data` is the JSON. On error, `error.response.status` and `error.response.data.message` hold the details, and `utils/errors.js` turns them into a readable message.

## 3. How REST APIs work (CRUD ↔ HTTP)
| CRUD | HTTP method | Example | Success code |
|---|---|---|---|
| Create | POST | `POST /api/admin/fees` | 201 Created |
| Read | GET | `GET /api/admin/fees/1001` | 200 OK |
| Update | PUT | `PUT /api/admin/fees/1001` | 200 OK |
| Delete | DELETE | `DELETE /api/admin/fees/1019` | 200 OK (+ message) |

In Spring: `@RestController`, `@RequestMapping("/api/admin/fees")`, `@GetMapping`, `@PostMapping`, `@PutMapping("/{feeId}")`, `@DeleteMapping("/{feeId}")`. `@PathVariable` reads the id, `@RequestParam` reads `?studentId=`, `@RequestBody` reads the JSON, and `@Valid` runs the validation annotations.

## 4. How Spring Boot connects to MySQL
- `pom.xml`: `mysql-connector-j` (JDBC driver) and `spring-boot-starter-data-jpa`.
- `application.properties`: `spring.datasource.url=jdbc:mysql://localhost:3306/academic_erp_fees`, with the username and password from environment variables.
- Spring Boot creates a connection pool (HikariCP) automatically.
- `ddl-auto=none`: the tables come from our SQL scripts, not from Hibernate, so the design PDF and the database are identical.

## 5. How JPA and Hibernate work
- **Entity** = class ↔ table (`entity/Fee.java`): `@Entity`, `@Table(name="fees")`, `@Id`, `@GeneratedValue(IDENTITY)`, `@Column`, `@ManyToOne @JoinColumn(name="student_id")`, `@Enumerated(EnumType.STRING)` for `fee_type`.
- The **nullable foreign key** `fees.domain_fee_id` is a `@ManyToOne` without `optional = false`, so a Fee may have no DomainFee.
- **Repository** = an interface that extends `JpaRepository`. `save`, `findById`, `delete` and `findAll` come for free. Spring writes SQL from method names:
  `existsByStudent_StudentIdAndDescriptionIgnoreCaseAndDueDate(...)` → `SELECT ... WHERE student_id=? AND LOWER(description)=LOWER(?) AND due_date=?`
- **`@Transactional`**: everything inside the method is one database transaction. Creating a domain fee inserts one `domain_fees` row and N `fees` rows; if anything fails, **all** are rolled back.
- **Dirty checking**: in `updateDomainFee` we only change the fields of loaded entities. Hibernate saves them automatically when the transaction ends, so there's no explicit `save()`.

## 6. How Google OAuth works
1. The browser goes to `/oauth2/authorization/google`, and Spring redirects to Google.
2. The user signs in at Google. Google redirects back to `/login/oauth2/code/google?code=...`.
3. Spring exchanges the code (plus the client secret) for a token and fetches the user's email and name.
4. `CustomOAuth2UserService` looks up the email in `users`. Unknown email → login refused (`/login?error=unregistered_user`). Known email → role from the database.
5. A session (JSESSIONID cookie) is created, and `OAuth2LoginSuccessHandler` redirects to the dashboard for that role.

Client ID and secret come from environment variables (`env.sh`) and are never hard-coded.

## 7. How RBAC works
- `users.role` = `ADMIN` (accounts department employee) or `STUDENT` (normal user).
- At login, the user gets the authority `ROLE_ADMIN` or `ROLE_STUDENT` (`AppUserPrincipal`).
- `SecurityConfig`:
  ```java
  .requestMatchers("/api/admin/**").hasRole("ADMIN")
  .requestMatchers("/api/student/**").hasRole("STUDENT")
  .anyRequest().authenticated()
  ```
  Wrong role → 403; not logged in → 401 (`SecurityErrorHandler`).
- Students never send a student id. `StudentController` takes it from the session (`@AuthenticationPrincipal`), so they can only read their own fees.
- `ProtectedRoute.jsx` hides pages on the frontend. That is only for the user experience; the backend is the real guard.

## 8. How the entities are related
```
User 1 ── 0..1 Student            (students.user_id UNIQUE)
Domain 1 ── 0..* Student           (students.domain_id)
Domain 1 ── 0..* DomainFee         (domain_fees.domain_id)
Student 1 ── 0..* Fee              (fees.student_id)
DomainFee 0..1 ── 1..* Fee         (fees.domain_fee_id, NULL for individual fees)
Fee 1 ── 0..* Payment              (payments.fee_id)
```

## 9. How "add fee to a domain" works (the key part of 6.2)
`DomainFeeService.createDomainFee()`:
1. Load the domain → 404 if it doesn't exist.
2. Check the dates (due ≥ bill).
3. Load all students of the domain → **400 if there are none**.
4. **409** if this domain fee already exists, or if any student already has a fee with the same description and due date.
5. Save one `DomainFee`.
6. Use a **for-loop over the students**: create one `Fee` per student with `domainFee = savedDomainFee`.
7. Everything happens in one transaction: all students get the fee, or none do.

**Why copy the values into each student's fee?** Each student's fee is a separate record. It can be paid separately (6.1), shown on that student's bill history (6.3), or changed for one student only (e.g. a scholarship). `domain_fee_id` only remembers the group, so the whole group can be updated or deleted later.

**Update domain fee:** check every linked fee first (no student may have paid more than the new amount), then copy the new values into the domain fee and every linked fee.
**Delete domain fee:** refused if any student has paid; otherwise delete all linked fees, then the domain fee.
**Editing one student's copy** sets `domain_fee_id = NULL`, so it becomes an individual fee and later domain-fee updates don't overwrite it.

## 10. How totals and statuses are calculated
In `FeeService` (nothing derived is stored):
```java
BigDecimal total = BigDecimal.ZERO;
for (Payment payment : fee.getPayments()) {
    total = total.add(payment.getAmount());
}
balance = fee.getAmount().subtract(total);
```
Status: balance 0 → PAID; due date passed → OVERDUE; something paid → PARTIALLY_PAID; else PENDING.
`BigDecimal` is used because `double` gives rounding errors with money.

## 11. Validation and exception handling
- **DTO validation** (`FeeRequest`, `DomainFeeRequest`): `@NotNull`, `@NotBlank`, `@Size`, `@Positive`, `@Digits`. A failure becomes `MethodArgumentNotValidException` → 400 with `fieldErrors`, which are shown under each form field.
- **Business rules in services** throw our exceptions:
  - `ResourceNotFoundException` → 404 (fee, student or domain not found)
  - `BadRequestException` → 400 (due date before bill date, amount below what was paid, domain without students, changing the student or domain)
  - `DuplicateResourceException` → 409 (duplicate fee, deleting a paid fee)
- `GlobalExceptionHandler` (`@RestControllerAdvice`) turns each exception into the same JSON. It also handles bad JSON or an unknown fee type (400), `/fees/abc` (400), database constraint violations (409) and **MySQL down (503)**. Anything unexpected becomes 500 with a generic message, and the details are only logged.
- Security errors (401/403) are written by `SecurityErrorHandler`, because they happen before the controllers are reached.
- The **database** also protects the data: UNIQUE keys, CHECK constraints (amount > 0, due ≥ bill, valid fee type) and foreign keys with ON DELETE RESTRICT.

## 12. Which files to change for a new or modified feature
**SQL scripts → Entity → Repository → DTO → Service → Controller → SecurityConfig → erpApi.js → Page / FeeTable / App.jsx route / Sidebar → documentation.** README Appendix B has worked examples.

## 13. Likely viva questions
| Question | Short answer |
|---|---|
| Why a separate `domain_fees` table? | To remember which fees were added together, so they can be updated or deleted as a group, and to stop the same domain fee being added twice. |
| Why is `domain_fee_id` nullable? | A fee added to a single student does not belong to any domain fee. |
| What happens to a student who joins the domain later? | They don't get existing domain fees automatically (listed as a future enhancement). |
| Why can't a paid fee be deleted? | The payment records would lose their fee, and the accounts would no longer balance. The FK `payments.fee_id` with RESTRICT also prevents it. |
| Why PUT and not PATCH? | The form always sends the complete fee, so the whole resource is replaced. |
| How is a domain fee "all or nothing"? | `@Transactional` on `createDomainFee`: any exception rolls back every insert. |
| What is CSRF? | A forged request from another site using your login cookie. Spring issues an `XSRF-TOKEN` cookie, Axios sends it back in a header on POST/PUT/DELETE, and Spring compares the two. |
| Why DTOs instead of entities? | They send only the needed fields, include calculated values (paid, balance, status), and avoid lazy-loading and recursion problems. |
