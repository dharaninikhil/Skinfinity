package com.skinfinity.cart;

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
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(CartItemRepository cartItemRepository,
                       ProductRepository productRepository,
                       UserRepository userRepository) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    private User loadUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> ApiException.notFound("User not found"));
    }

    @Transactional(readOnly = true)
    public List<CartLineItemDto> list(String email) {
        User user = loadUser(email);
        return cartItemRepository.findAllByUserOrderByCreatedAtDesc(user).stream()
                .map(CartLineItemDto::from)
                .toList();
    }

    @Transactional
    public CartLineItemDto setQuantity(String email, UUID productId, int quantity) {
        User user = loadUser(email);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> ApiException.notFound("Product not found: " + productId));

        if (quantity <= 0) {
            cartItemRepository.deleteByUserAndProductId(user, productId);
            return null;
        }

        if (quantity > product.getStockQuantity()) {
            throw ApiException.badRequest("Not enough stock — only " + product.getStockQuantity() + " available");
        }

        CartItem item = cartItemRepository.findByUserAndProductId(user, productId)
                .map(existing -> {
                    existing.setQuantity(quantity);
                    return existing;
                })
                .orElseGet(() -> CartItem.builder()
                        .user(user)
                        .product(product)
                        .quantity(quantity)
                        .build());

        return CartLineItemDto.from(cartItemRepository.save(item));
    }

    @Transactional
    public void remove(String email, UUID productId) {
        User user = loadUser(email);
        cartItemRepository.deleteByUserAndProductId(user, productId);
    }

    @Transactional
    public void clear(String email) {
        User user = loadUser(email);
        cartItemRepository.deleteAllByUser(user);
    }
}
