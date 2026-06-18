package com.contentctr.controller;

import com.contentctr.dto.CtrStatsDto;
import com.contentctr.service.CtrService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ctr")
@RequiredArgsConstructor
public class CtrController {

    private final CtrService ctrService;

    @PostMapping("/impression")
    public ResponseEntity<Void> recordImpression(@RequestBody Map<String, Object> body) {
        Long contentId = Long.valueOf(body.get("contentId").toString());
        String platform = body.get("platform").toString();
        ctrService.recordImpression(contentId, platform);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/click")
    public ResponseEntity<Void> recordClick(@RequestBody Map<String, Object> body) {
        Long contentId = Long.valueOf(body.get("contentId").toString());
        String platform = body.get("platform").toString();
        ctrService.recordClick(contentId, platform);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/stats/{contentId}")
    public ResponseEntity<CtrStatsDto> getStats(@PathVariable Long contentId) {
        return ResponseEntity.ok(ctrService.getStats(contentId));
    }
}
