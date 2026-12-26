package com.skinfinity.cart;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public List<CartLineItemDto> list(@AuthenticationPrincipal UserDetails userDetails) {
        return cartService.list(userDetails.getUsername());
    }

    @PostMapping("/items")
    public ResponseEntity<CartLineItemDto> addOrUpdate(@AuthenticationPrincipal UserDetails userDetails,
                                                       @Valid @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(cartService.setQuantity(userDetails.getUsername(), request.productId(), request.quantity()));
    }

    @PutMapping("/items/{productId}")
    public ResponseEntity<CartLineItemDto> setQuantity(@AuthenticationPrincipal UserDetails userDetails,
                                                       @PathVariable UUID productId,
                                                       @Valid @RequestBody CartQuantityRequest request) {
        CartLineItemDto result = cartService.setQuantity(userDetails.getUsername(), productId, request.quantity());
        return result == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(result);
    }

    @DeleteMapping("/items/{productId}")
    public ResponseEntity<Void> remove(@AuthenticationPrincipal UserDetails userDetails,
                                       @PathVariable UUID productId) {
        cartService.remove(userDetails.getUsername(), productId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> clear(@AuthenticationPrincipal UserDetails userDetails) {
        cartService.clear(userDetails.getUsername());
        return ResponseEntity.ok().build();
    }

    public record CartQuantityRequest(@jakarta.validation.constraints.NotNull @jakarta.validation.constraints.Positive Integer quantity) {
    }
}
