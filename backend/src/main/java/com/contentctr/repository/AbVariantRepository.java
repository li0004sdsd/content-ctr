package com.contentctr.repository;

import com.contentctr.entity.AbVariant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AbVariantRepository extends JpaRepository<AbVariant, Long> {
    List<AbVariant> findByAbTestId(Long abTestId);
}
