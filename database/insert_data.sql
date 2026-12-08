-- =====================================================================
-- Academic ERP - Use Case 6.2 (CRUD Fee Details)
-- File   : insert_data.sql
-- Purpose: Sample (fictional) data for the demonstration.
-- Run this AFTER create_tables.sql and alter_tables.sql.
--
-- !!! BEFORE RUNNING: replace the two placeholder Gmail addresses below
-- !!! with YOUR OWN two Google accounts:
-- !!!     nihalshetty17@gmail.com    -> Accounts employee (ADMIN)
-- !!!     rajeshshettybang@gmail.com  -> Student (normal user)
-- The other students use @example.edu addresses (cannot sign in, but
-- their fees are managed by the Admin).
--
-- Domain "M.Sc Digital Society" intentionally has NO students, so adding a
-- domain fee to it demonstrates the "domain has no students" error.
-- =====================================================================

USE academic_erp_fees;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE payments;
TRUNCATE TABLE fees;
TRUNCATE TABLE domain_fees;
TRUNCATE TABLE students;
TRUNCATE TABLE domains;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- -------------------- users --------------------
INSERT INTO users
    (user_id, email, full_name, role, is_active)
VALUES
    (1, 'your.admin.email@gmail.com', 'Accounts Officer', 'ADMIN', TRUE),
    (2, 'your.student.email@gmail.com', 'Aarav Sharma', 'STUDENT', TRUE),
    (3, 'priya.nair@example.edu', 'Priya Nair', 'STUDENT', TRUE),
    (4, 'rohan.verma@example.edu', 'Rohan Verma', 'STUDENT', TRUE),
    (5, 'sneha.iyer@example.edu', 'Sneha Iyer', 'STUDENT', TRUE),
    (6, 'karan.mehta@example.edu', 'Karan Mehta', 'STUDENT', TRUE),
    (7, 'ananya.reddy@example.edu', 'Ananya Reddy', 'STUDENT', TRUE),
    (8, 'vikram.rao@example.edu', 'Vikram Rao', 'STUDENT', TRUE),
    (9, 'meera.pillai@example.edu', 'Meera Pillai', 'STUDENT', TRUE),
    (10, 'arjun.das@example.edu', 'Arjun Das', 'STUDENT', TRUE);

-- -------------------- domains --------------------
INSERT INTO domains
    (domain_id, code, name)
VALUES
    (1, 'MT-CSE', 'M.Tech CSE'),
    (2, 'IMT-CSE', 'iM.Tech CSE'),
    (3, 'MT-ECE', 'M.Tech ECE'),
    (4, 'IMT-ECE', 'iM.Tech ECE'),
    (5, 'MS-DS', 'M.Sc Digital Society');

-- -------------------- students --------------------
INSERT INTO students
    (student_id, user_id, roll_number, domain_id, admission_year)
VALUES
    (1, 2, 'MT2025001', 1, 2025),
    (2, 3, 'MT2025002', 1, 2025),
    (3, 4, 'MT2025003', 1, 2025),
    (4, 5, 'IMT2023014', 2, 2023),
    (5, 6, 'IMT2023015', 2, 2023),
    (6, 7, 'MT2025101', 3, 2025),
    (7, 8, 'MT2025102', 3, 2025),
    (8, 9, 'IMT2024021', 4, 2024),
    (9, 10, 'IMT2024022', 4, 2024);

-- -------------------- domain_fees --------------------
INSERT INTO domain_fees
    (domain_fee_id, domain_id, fee_type, description, amount, bill_date, due_date)
VALUES
    (101, 1, 'TUITION', 'Semester 1 Tuition Fee (Aug-Dec 2026)', 50000.00, '2026-07-15', '2026-08-31'),
    (102, 1, 'LIBRARY', 'Library and Laboratory Fee 2026-27', 6000.00, '2026-08-01', '2026-09-15'),
    (103, 1, 'TUITION', 'Semester 2 Tuition Fee (Jan-May 2027)', 50000.00, '2026-12-01', '2027-01-31'),
    (104, 2, 'TUITION', 'Semester 7 Tuition Fee (Aug-Dec 2026)', 60000.00, '2026-07-10', '2026-08-31'),
    (105, 2, 'EXAMINATION', 'End-Semester Examination Fee (Dec 2026)', 2500.00, '2026-11-01', '2026-11-30'),
    (106, 3, 'TUITION', 'Semester 1 Tuition Fee (Aug-Dec 2026)', 50000.00, '2026-07-15', '2026-08-31'),
    (107, 4, 'TUITION', 'Semester 6 Tuition Fee (Jan-May 2027)', 55000.00, '2026-12-01', '2027-02-15');

-- -------------------- fees (domain_fee_id NULL = individual fee) --------------------
INSERT INTO fees
    (fee_id, student_id, domain_fee_id, fee_type, description, amount, bill_date, due_date)
VALUES
    (1001, 1, 101, 'TUITION', 'Semester 1 Tuition Fee (Aug-Dec 2026)', 50000.00, '2026-07-15', '2026-08-31'),
    (1002, 2, 101, 'TUITION', 'Semester 1 Tuition Fee (Aug-Dec 2026)', 50000.00, '2026-07-15', '2026-08-31'),
    (1003, 3, 101, 'TUITION', 'Semester 1 Tuition Fee (Aug-Dec 2026)', 50000.00, '2026-07-15', '2026-08-31'),
    (1004, 1, 102, 'LIBRARY', 'Library and Laboratory Fee 2026-27', 6000.00, '2026-08-01', '2026-09-15'),
    (1005, 2, 102, 'LIBRARY', 'Library and Laboratory Fee 2026-27', 6000.00, '2026-08-01', '2026-09-15'),
    (1006, 3, 102, 'LIBRARY', 'Library and Laboratory Fee 2026-27', 6000.00, '2026-08-01', '2026-09-15'),
    (1007, 1, 103, 'TUITION', 'Semester 2 Tuition Fee (Jan-May 2027)', 50000.00, '2026-12-01', '2027-01-31'),
    (1008, 2, 103, 'TUITION', 'Semester 2 Tuition Fee (Jan-May 2027)', 50000.00, '2026-12-01', '2027-01-31'),
    (1009, 3, 103, 'TUITION', 'Semester 2 Tuition Fee (Jan-May 2027)', 50000.00, '2026-12-01', '2027-01-31'),
    (1010, 4, 104, 'TUITION', 'Semester 7 Tuition Fee (Aug-Dec 2026)', 60000.00, '2026-07-10', '2026-08-31'),
    (1011, 5, 104, 'TUITION', 'Semester 7 Tuition Fee (Aug-Dec 2026)', 60000.00, '2026-07-10', '2026-08-31'),
    (1012, 4, 105, 'EXAMINATION', 'End-Semester Examination Fee (Dec 2026)', 2500.00, '2026-11-01', '2026-11-30'),
    (1013, 5, 105, 'EXAMINATION', 'End-Semester Examination Fee (Dec 2026)', 2500.00, '2026-11-01', '2026-11-30'),
    (1014, 6, 106, 'TUITION', 'Semester 1 Tuition Fee (Aug-Dec 2026)', 50000.00, '2026-07-15', '2026-08-31'),
    (1015, 7, 106, 'TUITION', 'Semester 1 Tuition Fee (Aug-Dec 2026)', 50000.00, '2026-07-15', '2026-08-31'),
    (1016, 8, 107, 'TUITION', 'Semester 6 Tuition Fee (Jan-May 2027)', 55000.00, '2026-12-01', '2027-02-15'),
    (1017, 9, 107, 'TUITION', 'Semester 6 Tuition Fee (Jan-May 2027)', 55000.00, '2026-12-01', '2027-02-15'),
    (1018, 1, NULL, 'HOSTEL', 'Hostel Fee - Semester 1', 30000.00, '2026-07-15', '2026-08-31'),
    (1019, 1, NULL, 'OTHER', 'Library Late Return Fine', 500.00, '2026-11-20', '2026-12-31'),
    (1020, 2, NULL, 'HOSTEL', 'Hostel Fee - Semester 1', 30000.00, '2026-07-15', '2026-08-31'),
    (1021, 4, NULL, 'MESS', 'Mess Advance - Semester 7', 18000.00, '2026-07-10', '2027-01-31'),
    (1022, 6, NULL, 'HOSTEL', 'Hostel Fee - Semester 1', 28000.00, '2026-07-15', '2026-08-31'),
    (1023, 8, NULL, 'EXAMINATION', 'Supplementary Examination Fee', 1500.00, '2026-11-15', '2026-12-20');

-- -------------------- payments --------------------
INSERT INTO payments
    (payment_id, fee_id, instalment_no, payment_date, amount, payment_mode, transaction_reference)
VALUES
    (5001, 1001, 1, '2026-08-01', 15000.00, 'UPI', 'TXN202608015001'),
    (5002, 1001, 2, '2026-08-15', 10000.00, 'NET_BANKING', 'TXN202608155002'),
    (5003, 1001, 3, '2026-08-30', 25000.00, 'UPI', 'TXN202608305003'),
    (5004, 1002, 1, '2026-08-10', 50000.00, 'NET_BANKING', 'TXN202608105004'),
    (5005, 1003, 1, '2026-08-20', 30000.00, 'UPI', 'TXN202608205005'),
    (5006, 1004, 1, '2026-09-01', 6000.00, 'UPI', 'TXN202609015006'),
    (5007, 1005, 1, '2026-09-10', 3000.00, 'CASH', 'TXN202609105007'),
    (5008, 1010, 1, '2026-07-25', 60000.00, 'NET_BANKING', 'TXN202607255008'),
    (5009, 1011, 1, '2026-08-05', 20000.00, 'UPI', 'TXN202608055009'),
    (5010, 1011, 2, '2026-08-25', 20000.00, 'UPI', 'TXN202608255010'),
    (5011, 1014, 1, '2026-08-12', 50000.00, 'CHEQUE', 'TXN202608125011'),
    (5012, 1015, 1, '2026-08-20', 25000.00, 'UPI', 'TXN202608205012'),
    (5013, 1018, 1, '2026-08-05', 30000.00, 'CARD', 'TXN202608055013'),
    (5014, 1020, 1, '2026-08-05', 15000.00, 'UPI', 'TXN202608055014'),
    (5015, 1021, 1, '2026-08-02', 6000.00, 'UPI', 'TXN202608025015');

-- Summary of sample fees (status as calculated by the backend between Dec 2026 and Jan 2027):
--   Fee 1001 | Aarav Sharma  | domain fee 101 | amount  50000 | paid  50000 | PAID
--   Fee 1002 | Priya Nair    | domain fee 101 | amount  50000 | paid  50000 | PAID
--   Fee 1003 | Rohan Verma   | domain fee 101 | amount  50000 | paid  30000 | OVERDUE
--   Fee 1004 | Aarav Sharma  | domain fee 102 | amount   6000 | paid   6000 | PAID
--   Fee 1005 | Priya Nair    | domain fee 102 | amount   6000 | paid   3000 | OVERDUE
--   Fee 1006 | Rohan Verma   | domain fee 102 | amount   6000 | paid      0 | OVERDUE
--   Fee 1007 | Aarav Sharma  | domain fee 103 | amount  50000 | paid      0 | PENDING
--   Fee 1008 | Priya Nair    | domain fee 103 | amount  50000 | paid      0 | PENDING
--   Fee 1009 | Rohan Verma   | domain fee 103 | amount  50000 | paid      0 | PENDING
--   Fee 1010 | Sneha Iyer    | domain fee 104 | amount  60000 | paid  60000 | PAID
--   Fee 1011 | Karan Mehta   | domain fee 104 | amount  60000 | paid  40000 | OVERDUE
--   Fee 1012 | Sneha Iyer    | domain fee 105 | amount   2500 | paid      0 | OVERDUE
--   Fee 1013 | Karan Mehta   | domain fee 105 | amount   2500 | paid      0 | OVERDUE
--   Fee 1014 | Ananya Reddy  | domain fee 106 | amount  50000 | paid  50000 | PAID
--   Fee 1015 | Vikram Rao    | domain fee 106 | amount  50000 | paid  25000 | OVERDUE
--   Fee 1016 | Meera Pillai  | domain fee 107 | amount  55000 | paid      0 | PENDING
--   Fee 1017 | Arjun Das     | domain fee 107 | amount  55000 | paid      0 | PENDING
--   Fee 1018 | Aarav Sharma  | individual     | amount  30000 | paid  30000 | PAID
--   Fee 1019 | Aarav Sharma  | individual     | amount    500 | paid      0 | PENDING
--   Fee 1020 | Priya Nair    | individual     | amount  30000 | paid  15000 | OVERDUE
--   Fee 1021 | Sneha Iyer    | individual     | amount  18000 | paid   6000 | PARTIALLY_PAID
--   Fee 1022 | Ananya Reddy  | individual     | amount  28000 | paid      0 | OVERDUE
--   Fee 1023 | Meera Pillai  | individual     | amount   1500 | paid      0 | PENDING
