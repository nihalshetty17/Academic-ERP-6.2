package com.academicerp.dto;

/**
 * Simple JSON reply such as { "message": "Fee 1019 deleted." }.
 */
public class MessageResponse {

    private String message;

    public MessageResponse() {
    }

    public MessageResponse(String message) {
        this.message = message;
    }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
