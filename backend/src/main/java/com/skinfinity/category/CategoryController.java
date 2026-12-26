package com.skinfinity.category;

import com.skinfinity.common.dto.CategoryDto;
import com.skinfinity.common.dto.ProductDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<CategoryDto> list() {
        return categoryService.listAll();
    }

    @GetMapping("/{slug}")
    public CategoryDto getBySlug(@PathVariable String slug) {
        return categoryService.getBySlug(slug);
    }

    @GetMapping("/{slug}/products")
    public List<ProductDto> productsBySlug(@PathVariable String slug) {
        return categoryService.getProductsBySlug(slug);
    }
}
