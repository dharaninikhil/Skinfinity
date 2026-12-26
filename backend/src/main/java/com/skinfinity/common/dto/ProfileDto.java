package com.skinfinity.common.dto;

import com.skinfinity.profile.Profile;

import java.time.LocalDateTime;
import java.util.UUID;

public record ProfileDto(
        UUID id,
        String email,
        String fullName,
        String skinType,
        String avatarUrl,
        String role,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    public static ProfileDto from(Profile profile) {
        if (profile == null) return null;
        return new ProfileDto(
                profile.getId(),
                profile.getUser() != null ? profile.getUser().getEmail() : null,
                profile.getFullName(),
                profile.getSkinType(),
                profile.getAvatarUrl(),
                profile.getUser() != null ? profile.getUser().getRole() : null,
                profile.getCreatedAt(),
                profile.getUpdatedAt());
    }
}
