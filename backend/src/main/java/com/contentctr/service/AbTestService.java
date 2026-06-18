package com.contentctr.service;

import com.contentctr.dto.AbTestDto;
import com.contentctr.dto.AbVariantDto;
import com.contentctr.entity.AbTest;
import com.contentctr.entity.AbVariant;
import com.contentctr.repository.AbTestRepository;
import com.contentctr.repository.AbVariantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AbTestService {

    private final AbTestRepository abTestRepository;
    private final AbVariantRepository abVariantRepository;

    public AbTestDto create(AbTestDto dto) {
        AbTest test = AbTest.builder()
            .contentId(dto.getContentId())
            .name(dto.getName())
            .status(AbTest.Status.RUNNING)
            .build();
        AbTest saved = abTestRepository.save(test);

        if (dto.getVariants() != null) {
            for (AbVariantDto vDto : dto.getVariants()) {
                AbVariant variant = AbVariant.builder()
                    .abTestId(saved.getId())
                    .variantType(vDto.getVariantType())
                    .value(vDto.getValue())
                    .impressions(0L)
                    .clicks(0L)
                    .ctr(0.0)
                    .build();
                abVariantRepository.save(variant);
            }
        }

        return findById(saved.getId());
    }

    public List<AbTestDto> findAll() {
        return abTestRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    public AbTestDto findById(Long id) {
        AbTest test = abTestRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("A/B test not found"));
        AbTestDto dto = toDto(test);
        List<AbVariant> variants = abVariantRepository.findByAbTestId(id);
        dto.setVariants(variants.stream().map(this::toVariantDto).collect(Collectors.toList()));
        return dto;
    }

    public void recordImpression(Long testId, Long variantId) {
        AbVariant variant = abVariantRepository.findById(variantId)
            .orElseThrow(() -> new RuntimeException("Variant not found"));
        variant.setImpressions(variant.getImpressions() + 1);
        updateCtr(variant);
        abVariantRepository.save(variant);
    }

    public void recordClick(Long testId, Long variantId) {
        AbVariant variant = abVariantRepository.findById(variantId)
            .orElseThrow(() -> new RuntimeException("Variant not found"));
        variant.setClicks(variant.getClicks() + 1);
        updateCtr(variant);
        abVariantRepository.save(variant);
    }

    public AbTestDto declareWinner(Long testId, Long variantId) {
        AbTest test = abTestRepository.findById(testId)
            .orElseThrow(() -> new RuntimeException("A/B test not found"));
        test.setWinnerId(variantId);
        test.setStatus(AbTest.Status.COMPLETED);
        abTestRepository.save(test);
        return findById(testId);
    }

    private void updateCtr(AbVariant variant) {
        long imp = variant.getImpressions();
        long clk = variant.getClicks();
        variant.setCtr(imp > 0 ? (double) clk / imp * 100 : 0.0);
    }

    private AbTestDto toDto(AbTest test) {
        AbTestDto dto = new AbTestDto();
        dto.setId(test.getId());
        dto.setContentId(test.getContentId());
        dto.setName(test.getName());
        dto.setStatus(test.getStatus());
        dto.setCreatedAt(test.getCreatedAt());
        dto.setWinnerId(test.getWinnerId());
        return dto;
    }

    private AbVariantDto toVariantDto(AbVariant v) {
        AbVariantDto dto = new AbVariantDto();
        dto.setId(v.getId());
        dto.setAbTestId(v.getAbTestId());
        dto.setVariantType(v.getVariantType());
        dto.setValue(v.getValue());
        dto.setImpressions(v.getImpressions());
        dto.setClicks(v.getClicks());
        dto.setCtr(v.getCtr());
        return dto;
    }
}
