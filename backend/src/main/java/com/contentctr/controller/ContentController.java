package com.contentctr.controller;

import com.contentctr.dto.ContentDto;
import com.contentctr.service.ContentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contents")
@RequiredArgsConstructor
public class ContentController {

    private final ContentService contentService;

    @PostMapping
    public ResponseEntity<ContentDto> create(@RequestBody ContentDto dto) {
        return ResponseEntity.ok(contentService.create(dto));
    }

    @GetMapping
    public ResponseEntity<List<ContentDto>> findAll() {
        return ResponseEntity.ok(contentService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ContentDto> findById(@PathVariable Long id) {
        return ResponseEntity.ok(contentService.findById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ContentDto> update(@PathVariable Long id, @RequestBody ContentDto dto) {
        return ResponseEntity.ok(contentService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        contentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
