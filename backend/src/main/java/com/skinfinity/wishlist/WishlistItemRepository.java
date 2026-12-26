package com.skinfinity.wishlist;

import com.skinfinity.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, UUID> {

    List<WishlistItem> findAllByUserOrderByCreatedAtDesc(User user);

    Optional<WishlistItem> findByUserAndProductId(User user, UUID productId);

    boolean existsByUserAndProductId(User user, UUID productId);

    void deleteByUserAndProductId(User user, UUID productId);

    void deleteAllByUser(User user);
}
