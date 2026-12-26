package com.skinfinity.concern;

import com.skinfinity.common.ApiException;
import com.skinfinity.common.dto.ProductDto;
import com.skinfinity.common.dto.SkinConcernDto;
import com.skinfinity.product.Product;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ConcernService {

    private final SkinConcernRepository concernRepository;
    private final ProductConcernRepository productConcernRepository;

    public ConcernService(SkinConcernRepository concernRepository,
                          ProductConcernRepository productConcernRepository) {
        this.concernRepository = concernRepository;
        this.productConcernRepository = productConcernRepository;
    }

    @Transactional(readOnly = true)
    public List<SkinConcernDto> listAll() {
        return concernRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(SkinConcernDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public SkinConcern getBySlug(String slug) {
        return concernRepository.findBySlugIgnoreCase(slug)
                .orElseGet(() -> concernRepository.findBySlugIgnoreCase(slug.trim().toLowerCase().replace(" ", "-"))
                        .orElseThrow(() -> ApiException.notFound("Concern not found: " + slug)));
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getProductsForSlug(String slug) {
        SkinConcern concern = getBySlug(slug);
        return productConcernRepository.findProductsForConcern(concern.getId()).stream()
                .map(ProductDto::from)
                .toList();
    }
}
