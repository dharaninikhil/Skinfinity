package com.skinfinity.concern;

import com.skinfinity.common.dto.ProductDto;
import com.skinfinity.common.dto.SkinConcernDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/concerns")
public class ConcernController {

    private final ConcernService concernService;

    public ConcernController(ConcernService concernService) {
        this.concernService = concernService;
    }

    @GetMapping
    public List<SkinConcernDto> list() {
        return concernService.listAll();
    }

    @GetMapping("/{slug}")
    public ConcernWithProducts getBySlug(@PathVariable String slug) {
        SkinConcern concern = concernService.getBySlug(slug);
        List<ProductDto> products = concernService.getProductsForSlug(concern.getSlug());
        return new ConcernWithProducts(SkinConcernDto.from(concern), products);
    }

    public record ConcernWithProducts(SkinConcernDto concern, List<ProductDto> products) {
    }
}
