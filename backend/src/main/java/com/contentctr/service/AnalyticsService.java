package com.contentctr.service;

import com.contentctr.entity.Content;
import com.contentctr.entity.CtrEvent;
import com.contentctr.entity.User;
import com.contentctr.repository.ContentRepository;
import com.contentctr.repository.CtrEventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final ContentRepository contentRepository;
    private final CtrEventRepository ctrEventRepository;

    private User currentUser() {
        return (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    public List<Map<String, Object>> getOverview() {
        User user = currentUser();
        List<Content> contents = contentRepository.findByUserId(user.getId());
        List<Long> contentIds = contents.stream().map(Content::getId).collect(Collectors.toList());
        List<CtrEvent> events = contentIds.isEmpty() ? List.of() : ctrEventRepository.findAllByContentIds(contentIds);

        return contents.stream().map(content -> {
            long impressions = events.stream()
                .filter(e -> e.getContentId().equals(content.getId()) && e.getEventType() == CtrEvent.EventType.IMPRESSION)
                .count();
            long clicks = events.stream()
                .filter(e -> e.getContentId().equals(content.getId()) && e.getEventType() == CtrEvent.EventType.CLICK)
                .count();
            double ctr = impressions > 0 ? (double) clicks / impressions * 100 : 0.0;
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("contentId", content.getId());
            entry.put("title", content.getTitle());
            entry.put("platform", content.getPlatform());
            entry.put("impressions", impressions);
            entry.put("clicks", clicks);
            entry.put("ctr", ctr);
            return entry;
        }).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getByPlatform() {
        User user = currentUser();
        List<Content> contents = contentRepository.findByUserId(user.getId());
        List<Long> contentIds = contents.stream().map(Content::getId).collect(Collectors.toList());
        List<CtrEvent> events = contentIds.isEmpty() ? List.of() : ctrEventRepository.findAllByContentIds(contentIds);

        Map<String, long[]> platformMap = new LinkedHashMap<>();
        for (CtrEvent event : events) {
            platformMap.computeIfAbsent(event.getPlatform(), k -> new long[]{0, 0});
            if (event.getEventType() == CtrEvent.EventType.IMPRESSION) {
                platformMap.get(event.getPlatform())[0]++;
            } else {
                platformMap.get(event.getPlatform())[1]++;
            }
        }

        return platformMap.entrySet().stream().map(entry -> {
            long imp = entry.getValue()[0];
            long clk = entry.getValue()[1];
            double ctr = imp > 0 ? (double) clk / imp * 100 : 0.0;
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("platform", entry.getKey());
            result.put("impressions", imp);
            result.put("clicks", clk);
            result.put("ctr", ctr);
            return result;
        }).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getTrend(Long contentId, int days) {
        LocalDateTime since = LocalDateTime.now().minusDays(days);
        List<CtrEvent> events = ctrEventRepository.findByContentIdAndRecordedAtAfter(contentId, since);

        Map<String, long[]> dailyMap = new TreeMap<>();
        for (int i = 0; i < days; i++) {
            String date = LocalDateTime.now().minusDays(days - 1 - i).toLocalDate().toString();
            dailyMap.put(date, new long[]{0, 0});
        }

        for (CtrEvent event : events) {
            String date = event.getRecordedAt().toLocalDate().toString();
            dailyMap.computeIfAbsent(date, k -> new long[]{0, 0});
            if (event.getEventType() == CtrEvent.EventType.IMPRESSION) {
                dailyMap.get(date)[0]++;
            } else {
                dailyMap.get(date)[1]++;
            }
        }

        return dailyMap.entrySet().stream().map(entry -> {
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("date", entry.getKey());
            point.put("impressions", entry.getValue()[0]);
            point.put("clicks", entry.getValue()[1]);
            return point;
        }).collect(Collectors.toList());
    }
}
