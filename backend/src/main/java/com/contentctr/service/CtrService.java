package com.contentctr.service;

import com.contentctr.dto.CtrStatsDto;
import com.contentctr.entity.CtrEvent;
import com.contentctr.repository.CtrEventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CtrService {

    private final CtrEventRepository ctrEventRepository;

    public void recordImpression(Long contentId, String platform) {
        CtrEvent event = CtrEvent.builder()
            .contentId(contentId)
            .eventType(CtrEvent.EventType.IMPRESSION)
            .platform(platform)
            .build();
        ctrEventRepository.save(event);
    }

    public void recordClick(Long contentId, String platform) {
        CtrEvent event = CtrEvent.builder()
            .contentId(contentId)
            .eventType(CtrEvent.EventType.CLICK)
            .platform(platform)
            .build();
        ctrEventRepository.save(event);
    }

    public CtrStatsDto getStats(Long contentId) {
        long impressions = ctrEventRepository.countByContentIdAndEventType(contentId, CtrEvent.EventType.IMPRESSION);
        long clicks = ctrEventRepository.countByContentIdAndEventType(contentId, CtrEvent.EventType.CLICK);
        double ctr = impressions > 0 ? (double) clicks / impressions * 100 : 0.0;
        return new CtrStatsDto(impressions, clicks, ctr);
    }
}
