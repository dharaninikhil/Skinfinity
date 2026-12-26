package com.skinfinity.cart;

import com.skinfinity.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CartItemRepository extends JpaRepository<CartItem, UUID> {

    List<CartItem> findAllByUserOrderByCreatedAtDesc(User user);

    Optional<CartItem> findByUserAndProductId(User user, UUID productId);

    void deleteByUserAndProductId(User user, UUID productId);

    void deleteAllByUser(User user);
}
