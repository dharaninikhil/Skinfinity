package com.skinfinity.wishlist;

import com.skinfinity.common.ApiException;
import com.skinfinity.product.Product;
import com.skinfinity.product.ProductRepository;
import com.skinfinity.user.User;
import com.skinfinity.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class WishlistService {

    private final WishlistItemRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public WishlistService(WishlistItemRepository wishlistRepository,
                           ProductRepository productRepository,
                           UserRepository userRepository) {
        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    private User loadUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> ApiException.notFound("User not found"));
    }

    @Transactional(readOnly = true)
    public List<WishlistItemDto> list(String email) {
        User user = loadUser(email);
        return wishlistRepository.findAllByUserOrderByCreatedAtDesc(user).stream()
                .map(WishlistItemDto::from)
                .toList();
    }

    @Transactional
    public WishlistItemDto add(String email, UUID productId) {
        User user = loadUser(email);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> ApiException.notFound("Product not found: " + productId));

        return wishlistRepository.findByUserAndProductId(user, productId)
                .map(WishlistItemDto::from)
                .orElseGet(() -> {
                    WishlistItem item = WishlistItem.builder().user(user).product(product).build();
                    return WishlistItemDto.from(wishlistRepository.save(item));
                });
    }

    @Transactional
    public void remove(String email, UUID productId) {
        User user = loadUser(email);
        wishlistRepository.deleteByUserAndProductId(user, productId);
    }

    @Transactional
    public void clear(String email) {
        User user = loadUser(email);
        wishlistRepository.deleteAllByUser(user);
    }
}
