package com.skinfinity.concern;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SkinConcernRepository extends JpaRepository<SkinConcern, UUID> {

    List<SkinConcern> findAllByOrderByDisplayOrderAsc();

    Optional<SkinConcern> findBySlugIgnoreCase(String slug);
}
