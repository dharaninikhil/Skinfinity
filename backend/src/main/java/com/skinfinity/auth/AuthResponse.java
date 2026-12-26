package com.skinfinity.auth;

/**
 * Returned by register/login: a JWT to use as a Bearer token plus the authenticated user profile.
 */
public record AuthResponse(
        String token,
        UserInfo user
) {
    public record UserInfo(
            String id,
            String email,
            String fullName,
            String skinType,
            String role
    ) {
    }
}
