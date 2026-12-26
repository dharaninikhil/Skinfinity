package com.skinfinity.common.dto;

import com.skinfinity.concern.SkinConcern;

import java.time.LocalDateTime;
import java.util.UUID;

public record SkinConcernDto(
        UUID id,
        String name,
        String slug,
        String description,
        int displayOrder,
        LocalDateTime createdAt
) {

    public static SkinConcernDto from(SkinConcern concern) {
        if (concern == null) return null;
        return new SkinConcernDto(
                concern.getId(),
                concern.getName(),
                concern.getSlug(),
                concern.getDescription(),
                concern.getDisplayOrder(),
                concern.getCreatedAt());
    }
}
