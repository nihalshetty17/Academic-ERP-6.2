-- =====================================================================
-- Academic ERP - Use Case 6.2 (CRUD Fee Details)
-- File   : create_tables.sql
-- Purpose: Creates the database and all tables with primary keys,
--          data types and NOT NULL rules.
--          Foreign keys, UNIQUE constraints, CHECK constraints and
--          indexes are added separately in alter_tables.sql.
-- Run order: 1) create_tables.sql  2) alter_tables.sql  3) insert_data.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS academic_erp_fees
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE academic_erp_fees;

-- Drop in reverse dependency order so the script can be re-run safely.
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS fees;
DROP TABLE IF EXISTS domain_fees;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS domains;
DROP TABLE IF EXISTS users;

-- ---------------------------------------------------------------------
-- users : every person who can log in with Google.
--   ADMIN   = employee of the Accounts department (manages fee details)
--   STUDENT = normal user (can only view their own fee details)
-- ---------------------------------------------------------------------
CREATE TABLE users (
    user_id     BIGINT        NOT NULL AUTO_INCREMENT,
    email       VARCHAR(100)  NOT NULL,
    full_name   VARCHAR(100)  NOT NULL,
    role        VARCHAR(20)   NOT NULL,
    is_active   BOOLEAN       NOT NULL DEFAULT TRUE,
    CONSTRAINT pk_users PRIMARY KEY (user_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- domains : academic programmes such as M.Tech CSE, iM.Tech ECE.
-- ---------------------------------------------------------------------
CREATE TABLE domains (
    domain_id   BIGINT        NOT NULL AUTO_INCREMENT,
    code        VARCHAR(20)   NOT NULL,
    name        VARCHAR(100)  NOT NULL,
    CONSTRAINT pk_domains PRIMARY KEY (domain_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- students : academic details of a STUDENT user (1 user -> 1 student).
-- ---------------------------------------------------------------------
CREATE TABLE students (
    student_id      BIGINT       NOT NULL AUTO_INCREMENT,
    user_id         BIGINT       NOT NULL,
    roll_number     VARCHAR(20)  NOT NULL,
    domain_id       BIGINT       NOT NULL,
    admission_year  INT          NOT NULL,
    CONSTRAINT pk_students PRIMARY KEY (student_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- domain_fees : a fee added to a whole DOMAIN at once.
-- When it is created, one row is inserted into "fees" for every student
-- of that domain. This row remembers the group so it can later be
-- updated or deleted for all those students together.
-- ---------------------------------------------------------------------
CREATE TABLE domain_fees (
    domain_fee_id  BIGINT         NOT NULL AUTO_INCREMENT,
    domain_id      BIGINT         NOT NULL,
    fee_type       VARCHAR(20)    NOT NULL,
    description    VARCHAR(200)   NOT NULL,
    amount         DECIMAL(10,2)  NOT NULL,
    bill_date      DATE           NOT NULL,
    due_date       DATE           NOT NULL,
    CONSTRAINT pk_domain_fees PRIMARY KEY (domain_fee_id)
) ENGINE = InnoDB AUTO_INCREMENT = 101;

-- ---------------------------------------------------------------------
-- fees : one fee charged to one student.
-- domain_fee_id is NULL for a fee added to the student individually,
-- and points to domain_fees for a fee added to the whole domain.
-- Total paid, balance and status are NOT stored; they are calculated
-- from the payments table.
-- ---------------------------------------------------------------------
CREATE TABLE fees (
    fee_id         BIGINT         NOT NULL AUTO_INCREMENT,
    student_id     BIGINT         NOT NULL,
    domain_fee_id  BIGINT         NULL,
    fee_type       VARCHAR(20)    NOT NULL,
    description    VARCHAR(200)   NOT NULL,
    amount         DECIMAL(10,2)  NOT NULL,
    bill_date      DATE           NOT NULL,
    due_date       DATE           NOT NULL,
    CONSTRAINT pk_fees PRIMARY KEY (fee_id)
) ENGINE = InnoDB AUTO_INCREMENT = 1001;

-- ---------------------------------------------------------------------
-- payments : instalments paid towards a fee (recorded by Use Case 6.1).
-- In this use case they are read-only: they decide whether a fee may be
-- edited or deleted.
-- ---------------------------------------------------------------------
CREATE TABLE payments (
    payment_id             BIGINT         NOT NULL AUTO_INCREMENT,
    fee_id                 BIGINT         NOT NULL,
    instalment_no          INT            NOT NULL,
    payment_date           DATE           NOT NULL,
    amount                 DECIMAL(10,2)  NOT NULL,
    payment_mode           VARCHAR(20)    NOT NULL,
    transaction_reference  VARCHAR(50)    NOT NULL,
    CONSTRAINT pk_payments PRIMARY KEY (payment_id)
) ENGINE = InnoDB AUTO_INCREMENT = 5001;
