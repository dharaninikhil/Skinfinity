package com.skinfinity.product;

import com.skinfinity.common.ApiException;
import com.skinfinity.common.dto.CategoryDto;
import com.skinfinity.common.dto.ProductDto;
import com.skinfinity.category.Category;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductDto> listAll() {
        return productRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(ProductDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductDto> newArrivals() {
        return productRepository.findByIsNewTrueOrderByCreatedAtDesc().stream()
                .map(ProductDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductDto getById(UUID id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Product not found: " + id));
        return ProductDto.from(product);
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getByCategory(UUID categoryId) {
        return productRepository.findAllByCategory_IdOrderByCreatedAtDesc(categoryId).stream()
                .map(ProductDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductDto> search(String query) {
        String q = query == null ? "" : query.trim();
        if (q.isBlank()) {
            return listAll().stream().limit(24).toList();
        }
        return productRepository
                .findByNameContainingIgnoreCaseOrShortDescriptionContainingIgnoreCaseOrDescriptionContainingIgnoreCase(
                        q, q, q)
                .stream()
                .limit(24)
                .map(ProductDto::from)
                .toList();
    }
}
