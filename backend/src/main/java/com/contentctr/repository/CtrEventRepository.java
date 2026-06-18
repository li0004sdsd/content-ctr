package com.contentctr.repository;

import com.contentctr.entity.CtrEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface CtrEventRepository extends JpaRepository<CtrEvent, Long> {
    long countByContentIdAndEventType(Long contentId, CtrEvent.EventType eventType);
    List<CtrEvent> findByContentIdIn(List<Long> contentIds);

    @Query("SELECT e FROM CtrEvent e WHERE e.contentId = :contentId AND e.recordedAt >= :since")
    List<CtrEvent> findByContentIdAndRecordedAtAfter(@Param("contentId") Long contentId, @Param("since") LocalDateTime since);

    @Query("SELECT e FROM CtrEvent e WHERE e.contentId IN :contentIds")
    List<CtrEvent> findAllByContentIds(@Param("contentIds") List<Long> contentIds);
}
