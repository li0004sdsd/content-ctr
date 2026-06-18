package com.contentctr.dto;

import com.contentctr.entity.AbVariant;
import lombok.Data;

@Data
public class AbVariantDto {
    private Long id;
    private Long abTestId;
    private AbVariant.VariantType variantType;
    private String value;
    private Long impressions;
    private Long clicks;
    private Double ctr;
}
