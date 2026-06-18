package com.contentctr.controller;

import com.contentctr.dto.AbTestDto;
import com.contentctr.service.AbTestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/abtests")
@RequiredArgsConstructor
public class AbTestController {

    private final AbTestService abTestService;

    @PostMapping
    public ResponseEntity<AbTestDto> create(@RequestBody AbTestDto dto) {
        return ResponseEntity.ok(abTestService.create(dto));
    }

    @GetMapping
    public ResponseEntity<List<AbTestDto>> findAll() {
        return ResponseEntity.ok(abTestService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AbTestDto> findById(@PathVariable Long id) {
        return ResponseEntity.ok(abTestService.findById(id));
    }

    @PostMapping("/{id}/impression/{variantId}")
    public ResponseEntity<Void> recordImpression(@PathVariable Long id, @PathVariable Long variantId) {
        abTestService.recordImpression(id, variantId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/click/{variantId}")
    public ResponseEntity<Void> recordClick(@PathVariable Long id, @PathVariable Long variantId) {
        abTestService.recordClick(id, variantId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/declare-winner/{variantId}")
    public ResponseEntity<AbTestDto> declareWinner(@PathVariable Long id, @PathVariable Long variantId) {
        return ResponseEntity.ok(abTestService.declareWinner(id, variantId));
    }
}
