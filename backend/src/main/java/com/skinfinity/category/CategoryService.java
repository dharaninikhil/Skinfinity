package com.skinfinity.category;

import com.skinfinity.common.ApiException;
import com.skinfinity.common.dto.CategoryDto;
import com.skinfinity.common.dto.ProductDto;
import com.skinfinity.product.ProductRepository;
import com.skinfinity.product.Product;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> listAll() {
        return categoryRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(CategoryDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoryDto getBySlug(String slug) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> ApiException.notFound("Category not found: " + slug));
        return CategoryDto.from(category);
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getProductsBySlug(String slug) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> ApiException.notFound("Category not found: " + slug));
        return productRepository.findAllByCategory_IdOrderByCreatedAtDesc(category.getId()).stream()
                .map(ProductDto::from)
                .toList();
    }
}
