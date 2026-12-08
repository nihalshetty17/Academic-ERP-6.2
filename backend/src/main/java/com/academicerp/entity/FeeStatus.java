package com.academicerp.entity;

/**
 * Status of a fee. It is NOT stored in the database;
 * FeeService calculates it from the fee's payments and due date.
 */
public enum FeeStatus {
    PENDING,
    PARTIALLY_PAID,
    PAID,
    OVERDUE
}
