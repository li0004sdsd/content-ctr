package com.contentctr.service;

import com.contentctr.dto.ContentDto;
import com.contentctr.entity.Content;
import com.contentctr.entity.User;
import com.contentctr.repository.ContentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ContentService {

    private final ContentRepository contentRepository;

    private User currentUser() {
        return (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    public ContentDto create(ContentDto dto) {
        User user = currentUser();
        Content content = Content.builder()
            .title(dto.getTitle())
            .description(dto.getDescription())
            .thumbnailUrl(dto.getThumbnailUrl())
            .platform(dto.getPlatform())
            .userId(user.getId())
            .build();
        return toDto(contentRepository.save(content));
    }

    public List<ContentDto> findAll() {
        User user = currentUser();
        return contentRepository.findByUserId(user.getId())
            .stream().map(this::toDto).collect(Collectors.toList());
    }

    public ContentDto findById(Long id) {
        User user = currentUser();
        Content content = contentRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new RuntimeException("Content not found"));
        return toDto(content);
    }

    public ContentDto update(Long id, ContentDto dto) {
        User user = currentUser();
        Content content = contentRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new RuntimeException("Content not found"));
        content.setTitle(dto.getTitle());
        content.setDescription(dto.getDescription());
        content.setThumbnailUrl(dto.getThumbnailUrl());
        content.setPlatform(dto.getPlatform());
        return toDto(contentRepository.save(content));
    }

    public void delete(Long id) {
        User user = currentUser();
        Content content = contentRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new RuntimeException("Content not found"));
        contentRepository.delete(content);
    }

    public ContentDto toDto(Content c) {
        ContentDto dto = new ContentDto();
        dto.setId(c.getId());
        dto.setTitle(c.getTitle());
        dto.setDescription(c.getDescription());
        dto.setThumbnailUrl(c.getThumbnailUrl());
        dto.setPlatform(c.getPlatform());
        dto.setCreatedAt(c.getCreatedAt());
        dto.setUpdatedAt(c.getUpdatedAt());
        dto.setUserId(c.getUserId());
        return dto;
    }
}
