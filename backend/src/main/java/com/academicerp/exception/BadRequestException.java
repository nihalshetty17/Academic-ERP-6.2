package com.academicerp.exception;

/** Thrown when input breaks a business rule (e.g. due date before bill date). Returns HTTP 400. */
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) {
        super(message);
    }
}
