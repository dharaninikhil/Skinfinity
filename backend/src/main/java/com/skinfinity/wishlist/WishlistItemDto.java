package com.skinfinity.wishlist;

import com.skinfinity.common.dto.ProductDto;
import com.skinfinity.wishlist.WishlistItem;

import java.time.LocalDateTime;
import java.util.UUID;

public record WishlistItemDto(
        UUID id,
        UUID productId,
        ProductDto product,
        LocalDateTime createdAt
) {

    public static WishlistItemDto from(WishlistItem item) {
        return new WishlistItemDto(
                item.getId(),
                item.getProduct() != null ? item.getProduct().getId() : null,
                ProductDto.from(item.getProduct()),
                item.getCreatedAt());
    }
}
