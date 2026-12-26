package com.skinfinity.product;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID> {

    List<Product> findByIsNewTrueOrderByCreatedAtDesc();

    List<Product> findAllByCategory_IdOrderByCreatedAtDesc(UUID categoryId);

    List<Product> findByNameContainingIgnoreCaseOrShortDescriptionContainingIgnoreCaseOrDescriptionContainingIgnoreCase(
            String name, String shortDescription, String description);

    List<Product> findAllByOrderByCreatedAtDesc();
}
