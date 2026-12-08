package com.academicerp.exception;

/** Thrown when a fee, domain fee, student or domain does not exist. Returns HTTP 404. */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
