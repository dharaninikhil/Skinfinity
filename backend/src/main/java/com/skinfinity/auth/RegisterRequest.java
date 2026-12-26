package com.skinfinity.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "email is required")
        @Email(message = "email must be valid")
        @Size(max = 255)
        String email,

        @NotBlank(message = "password is required")
        @Size(min = 6, max = 128, message = "password must be at least 6 characters")
        String password,

        @NotBlank(message = "fullName is required")
        @Size(max = 255)
        String fullName,

        @NotBlank(message = "skinType is required")
        @Size(max = 50)
        String skinType
) {
}
