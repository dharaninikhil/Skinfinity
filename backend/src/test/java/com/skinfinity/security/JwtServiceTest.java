package com.skinfinity.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtServiceTest {

    private static final String SECRET = "test-secret-key-that-is-at-least-256-bits-long-2026";

    @Test
    void generateTokenEmbedsSubjectAndRoleClaim() {
        JwtService jwtService = new JwtService(SECRET, 60);

        String token = jwtService.generateToken("user@example.com", "Test User", "USER");

        assertNotNull(token);
        assertEquals("user@example.com", jwtService.extractEmail(token));
        assertEquals("USER", jwtService.extractRole(token));
    }

    @Test
    void isTokenValidForMatchingUser() {
        JwtService jwtService = new JwtService(SECRET, 60);
        UserDetails user = new User("user@example.com", "password",
                List.of(new SimpleGrantedAuthority("ROLE_USER")));

        String token = jwtService.generateToken("user@example.com", "Test User", "USER");

        assertTrue(jwtService.isTokenValid(token, user));
    }

    @Test
    void isTokenValidRejectsMismatchedSubject() {
        JwtService jwtService = new JwtService(SECRET, 60);
        UserDetails other = new User("other@example.com", "password",
                List.of(new SimpleGrantedAuthority("ROLE_USER")));

        String token = jwtService.generateToken("user@example.com", "Test User", "USER");

        org.junit.jupiter.api.Assertions.assertFalse(jwtService.isTokenValid(token, other));
    }
}
