package com.contentctr.dto;

import com.contentctr.entity.Content;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ContentDto {
    private Long id;
    private String title;
    private String description;
    private String thumbnailUrl;
    private Content.Platform platform;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long userId;
}
