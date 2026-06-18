package com.contentctr.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class CtrStatsDto {
    private long impressions;
    private long clicks;
    private double ctr;
}
