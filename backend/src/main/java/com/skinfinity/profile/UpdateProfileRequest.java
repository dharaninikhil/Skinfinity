package com.skinfinity.profile;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "fullName is required")
        @Size(max = 255)
        String fullName,

        @NotBlank(message = "skinType is required")
        @Size(max = 50)
        String skinType
) {
}
