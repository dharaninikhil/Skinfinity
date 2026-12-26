package com.skinfinity.concern;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.skinfinity.product.Product;

import java.util.List;
import java.util.UUID;

public interface ProductConcernRepository extends JpaRepository<ProductConcern, UUID> {

    @Query("SELECT pc.product FROM ProductConcern pc WHERE pc.concern.id = :concernId")
    List<Product> findProductsForConcern(@Param("concernId") UUID concernId);
}
