package com.launchpilot.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.launchpilot.backend.model.AuditLog;
import com.launchpilot.backend.model.FeatureFlag;
import com.launchpilot.backend.repository.AuditLogRepository;
import com.launchpilot.backend.repository.FeatureFlagRepository;

@Service
public class FeatureFlagService {
    private final FeatureFlagRepository featureFlagRepository;
    private final AuditLogRepository auditLogRepository;

    public FeatureFlagService(FeatureFlagRepository featureFlagRepository, AuditLogRepository auditLogRepository) {
        this.featureFlagRepository = featureFlagRepository;
        this.auditLogRepository = auditLogRepository;
    }

    public List<FeatureFlag> getAllFlags() {
        return featureFlagRepository.findAll();
    }

    public FeatureFlag getFlagById(Long id) {
        return featureFlagRepository.findById(id).orElse(null);
    }

    public FeatureFlag createFlag(FeatureFlag newFlag) {
        if (newFlag.getRolloutPercentage() < 0 || newFlag.getRolloutPercentage() > 100) {
            throw new IllegalArgumentException("Rollout percentage must be between 0 and 100");
        } else {
            FeatureFlag saved = featureFlagRepository.save(newFlag);
            auditLogRepository
                    .save(new AuditLog("CREATED", saved.getKey(), "Rollout: " + saved.getRolloutPercentage() + "%"));
            return saved;
        }
    }

    public FeatureFlag toggleFlag(Long id) {
        FeatureFlag flag = getFlagById(id);

        if (flag == null) {
            return null;
        }

        flag.setEnabled(!flag.isEnabled());
        FeatureFlag saved = featureFlagRepository.save(flag);
        auditLogRepository.save(new AuditLog("TOGGLED", saved.getKey(), "Enabled set to " + saved.isEnabled()));
        return saved;
    }

    public boolean deleteFlag(Long id) {
        FeatureFlag deleted = featureFlagRepository.findById(id).orElse(null);
        if (deleted == null) {
            return false;
        } 
        featureFlagRepository.deleteById(id);
        auditLogRepository.save(new AuditLog("DELETED", deleted.getKey(), "Flag deleted"));
        return true;
    }

    public boolean evaluateFlag(String key, String userId) {
        FeatureFlag flag = featureFlagRepository.findByKey(key).orElse(null);
        if (flag == null || !flag.isEnabled()) {
            return false;
        } else if (flag.getRolloutPercentage() == 100) {
            return true;
        } else {
            int bucket = Math.floorMod(userId.hashCode(), 100);
            return bucket < flag.getRolloutPercentage();
        }

    }
}
