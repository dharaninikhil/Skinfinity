package com.skinfinity.common;

import java.time.Instant;
import java.util.List;

/**
 * Uniform error body for all API errors.
 */
public record ErrorResponse(int status, String error, String message, List<String> details, Instant timestamp) {

    public static ErrorResponse of(int status, String error, String message, Instant timestamp) {
        return new ErrorResponse(status, error, message, List.of(), timestamp);
    }
}
