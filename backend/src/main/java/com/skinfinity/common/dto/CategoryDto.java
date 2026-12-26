package com.skinfinity.common.dto;

import com.skinfinity.category.Category;

import java.time.LocalDateTime;
import java.util.UUID;

public record CategoryDto(
        UUID id,
        String name,
        String slug,
        String description,
        int displayOrder,
        LocalDateTime createdAt
) {

    public static CategoryDto from(Category category) {
        if (category == null) return null;
        return new CategoryDto(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.getDisplayOrder(),
                category.getCreatedAt());
    }
}
