package com.contentctr.controller;

import com.contentctr.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/overview")
    public ResponseEntity<List<Map<String, Object>>> overview() {
        return ResponseEntity.ok(analyticsService.getOverview());
    }

    @GetMapping("/by-platform")
    public ResponseEntity<List<Map<String, Object>>> byPlatform() {
        return ResponseEntity.ok(analyticsService.getByPlatform());
    }

    @GetMapping("/trend")
    public ResponseEntity<List<Map<String, Object>>> trend(
        @RequestParam Long contentId,
        @RequestParam(defaultValue = "7") int days
    ) {
        return ResponseEntity.ok(analyticsService.getTrend(contentId, days));
    }
}
