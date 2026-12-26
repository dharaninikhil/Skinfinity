package com.skinfinity.product;

import com.skinfinity.common.dto.ProductDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<ProductDto> list() {
        return productService.listAll();
    }

    @GetMapping("/new")
    public List<ProductDto> newArrivals() {
        return productService.newArrivals();
    }

    @GetMapping("/search")
    public List<ProductDto> search(@RequestParam(name = "q", required = false, defaultValue = "") String query) {
        return productService.search(query);
    }

    @GetMapping("/{id}")
    public ProductDto getById(@PathVariable UUID id) {
        return productService.getById(id);
    }
}
