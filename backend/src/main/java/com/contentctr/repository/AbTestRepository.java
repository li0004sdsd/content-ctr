package com.contentctr.repository;

import com.contentctr.entity.AbTest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AbTestRepository extends JpaRepository<AbTest, Long> {
    List<AbTest> findByContentId(Long contentId);
}
