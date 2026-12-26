package com.skinfinity.wishlist;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public List<WishlistItemDto> list(@AuthenticationPrincipal UserDetails userDetails) {
        return wishlistService.list(userDetails.getUsername());
    }

    @PostMapping("/{productId}")
    public ResponseEntity<WishlistItemDto> add(@AuthenticationPrincipal UserDetails userDetails,
                                               @PathVariable UUID productId) {
        return ResponseEntity.ok(wishlistService.add(userDetails.getUsername(), productId));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> remove(@AuthenticationPrincipal UserDetails userDetails,
                                       @PathVariable UUID productId) {
        wishlistService.remove(userDetails.getUsername(), productId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> clear(@AuthenticationPrincipal UserDetails userDetails) {
        wishlistService.clear(userDetails.getUsername());
        return ResponseEntity.ok().build();
    }
}
