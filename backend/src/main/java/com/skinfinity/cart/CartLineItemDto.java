package com.skinfinity.cart;

import com.skinfinity.common.dto.ProductDto;
import com.skinfinity.cart.CartItem;

import java.util.UUID;

public record CartLineItemDto(
        UUID id,
        ProductDto product,
        int quantity
) {

    public static CartLineItemDto from(CartItem item) {
        return new CartLineItemDto(item.getId(), ProductDto.from(item.getProduct()), item.getQuantity());
    }
}
