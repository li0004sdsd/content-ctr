package com.contentctr.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "ab_variants")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AbVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long abTestId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VariantType variantType;

    @Column(nullable = false)
    private String value;

    @Builder.Default
    private Long impressions = 0L;

    @Builder.Default
    private Long clicks = 0L;

    @Builder.Default
    private Double ctr = 0.0;

    public enum VariantType {
        TITLE, THUMBNAIL
    }
}
