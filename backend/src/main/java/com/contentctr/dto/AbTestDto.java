package com.contentctr.dto;

import com.contentctr.entity.AbTest;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class AbTestDto {
    private Long id;
    private Long contentId;
    private String name;
    private AbTest.Status status;
    private LocalDateTime createdAt;
    private Long winnerId;
    private List<AbVariantDto> variants;
}
