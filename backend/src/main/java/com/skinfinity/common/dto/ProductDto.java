package com.skinfinity.common.dto;

import com.skinfinity.product.Product;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record ProductDto(
        UUID id,
        String name,
        String slug,
        String description,
        String shortDescription,
        BigDecimal price,
        String imageUrl,
        String ingredients,
        String howToUse,
        boolean isNew,
        int stockQuantity,
        CategoryDto category,
        LocalDateTime createdAt
) {

    public static ProductDto from(Product product) {
        if (product == null) return null;
        return new ProductDto(
                product.getId(),
                product.getName(),
                product.getSlug(),
                product.getDescription(),
                product.getShortDescription(),
                product.getPrice(),
                product.getImageUrl(),
                product.getIngredients(),
                product.getHowToUse(),
                product.isNew(),
                product.getStockQuantity(),
                CategoryDto.from(product.getCategory()),
                product.getCreatedAt());
    }
}
