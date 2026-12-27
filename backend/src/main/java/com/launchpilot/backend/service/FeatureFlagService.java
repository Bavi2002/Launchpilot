package com.launchpilot.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.launchpilot.backend.model.FeatureFlag;
import com.launchpilot.backend.repository.FeatureFlagRepository;

@Service
public class FeatureFlagService {
    private final FeatureFlagRepository featureFlagRepository;

    public FeatureFlagService(FeatureFlagRepository featureFlagRepository) {
        this.featureFlagRepository = featureFlagRepository;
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
            return featureFlagRepository.save(newFlag);
        }
    }

    public FeatureFlag toggleFlag(Long id) {
        FeatureFlag flag = getFlagById(id);

        if (flag == null) {
            return null;
        }

        flag.setEnabled(!flag.isEnabled());
        return featureFlagRepository.save(flag);
    }

    public boolean deleteFlag(Long id) {
        if (!featureFlagRepository.existsById(id)) {
            return false;
        }

        featureFlagRepository.deleteById(id);
        return true;
    }

    public boolean evaluateFlag(String key, String userId){
        FeatureFlag flag = featureFlagRepository.findByKey(key).orElse(null);
        if(flag == null || !flag.isEnabled()) {
            return false;
        }else if(flag.getRolloutPercentage() == 100){
            return true;
        }else{
           int bucket = Math.abs(userId.hashCode()) % 100;
           return bucket < flag.getRolloutPercentage();
        }


    }
}
