-- =====================================================================
-- Academic ERP - Use Case 6.2 (CRUD Fee Details)
-- File   : alter_tables.sql
-- Purpose: Adds UNIQUE constraints, CHECK constraints, indexes and
--          foreign keys to the tables created by create_tables.sql.
-- Run this AFTER create_tables.sql and BEFORE insert_data.sql.
-- (CHECK constraints are enforced by MySQL 8.0.16 and newer.)
-- =====================================================================

USE academic_erp_fees;

-- ------------------------------ users --------------------------------
ALTER TABLE users
    ADD CONSTRAINT uk_users_email UNIQUE (email),
    ADD CONSTRAINT chk_users_role CHECK (role IN ('ADMIN', 'STUDENT'));

-- ----------------------------- domains -------------------------------
ALTER TABLE domains
    ADD CONSTRAINT uk_domains_code UNIQUE (code),
    ADD CONSTRAINT uk_domains_name UNIQUE (name);

-- ----------------------------- students ------------------------------
ALTER TABLE students
    ADD CONSTRAINT uk_students_user UNIQUE (user_id),
    ADD CONSTRAINT uk_students_roll_number UNIQUE (roll_number),
    ADD CONSTRAINT chk_students_admission_year CHECK (admission_year BETWEEN 2000 AND 2100),
    ADD INDEX idx_students_domain (domain_id),
    ADD CONSTRAINT fk_students_user
        FOREIGN KEY (user_id) REFERENCES users (user_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    ADD CONSTRAINT fk_students_domain
        FOREIGN KEY (domain_id) REFERENCES domains (domain_id)
        ON DELETE RESTRICT ON UPDATE CASCADE;

-- --------------------------- domain_fees -----------------------------
-- uk_domain_fees_unique : the same fee cannot be added twice to a domain.
ALTER TABLE domain_fees
    ADD CONSTRAINT uk_domain_fees_unique UNIQUE (domain_id, description, due_date),
    ADD CONSTRAINT chk_domain_fees_amount_positive CHECK (amount > 0),
    ADD CONSTRAINT chk_domain_fees_due_after_bill CHECK (due_date >= bill_date),
    ADD CONSTRAINT chk_domain_fees_type
        CHECK (fee_type IN ('TUITION', 'HOSTEL', 'MESS', 'EXAMINATION', 'LIBRARY', 'OTHER')),
    ADD CONSTRAINT fk_domain_fees_domain
        FOREIGN KEY (domain_id) REFERENCES domains (domain_id)
        ON DELETE RESTRICT ON UPDATE CASCADE;

-- ------------------------------- fees --------------------------------
-- uk_fees_unique : the same fee cannot be charged twice to one student.
ALTER TABLE fees
    ADD CONSTRAINT uk_fees_unique UNIQUE (student_id, description, due_date),
    ADD CONSTRAINT chk_fees_amount_positive CHECK (amount > 0),
    ADD CONSTRAINT chk_fees_due_after_bill CHECK (due_date >= bill_date),
    ADD CONSTRAINT chk_fees_type
        CHECK (fee_type IN ('TUITION', 'HOSTEL', 'MESS', 'EXAMINATION', 'LIBRARY', 'OTHER')),
    ADD INDEX idx_fees_domain_fee (domain_fee_id),
    ADD INDEX idx_fees_due_date (due_date),
    ADD CONSTRAINT fk_fees_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    ADD CONSTRAINT fk_fees_domain_fee
        FOREIGN KEY (domain_fee_id) REFERENCES domain_fees (domain_fee_id)
        ON DELETE RESTRICT ON UPDATE CASCADE;

-- ----------------------------- payments ------------------------------
ALTER TABLE payments
    ADD CONSTRAINT uk_payments_fee_instalment UNIQUE (fee_id, instalment_no),
    ADD CONSTRAINT uk_payments_txn_ref UNIQUE (transaction_reference),
    ADD CONSTRAINT chk_payments_amount_positive CHECK (amount > 0),
    ADD CONSTRAINT chk_payments_instalment_no CHECK (instalment_no >= 1),
    ADD CONSTRAINT chk_payments_mode
        CHECK (payment_mode IN ('CASH', 'UPI', 'CARD', 'NET_BANKING', 'CHEQUE')),
    ADD INDEX idx_payments_payment_date (payment_date),
    ADD CONSTRAINT fk_payments_fee
        FOREIGN KEY (fee_id) REFERENCES fees (fee_id)
        ON DELETE RESTRICT ON UPDATE CASCADE;

-- Notes on rules that span many rows (enforced in the backend services):
--  * A fee with payments cannot be deleted          (FeeService.deleteFee)
--  * A fee amount cannot go below the amount paid   (FeeService.updateFee, DomainFeeService.updateDomainFee)
--  * fk_payments_fee (RESTRICT) is the database safety net for the first rule.
