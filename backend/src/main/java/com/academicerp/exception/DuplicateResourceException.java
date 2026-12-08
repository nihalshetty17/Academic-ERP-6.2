package com.academicerp.exception;

/**
 * Thrown when a change conflicts with existing data: a duplicate fee, or deleting a fee
 * that already has payments. Returns HTTP 409 Conflict.
 */
public class DuplicateResourceException extends RuntimeException {
    public DuplicateResourceException(String message) {
        super(message);
    }
}
