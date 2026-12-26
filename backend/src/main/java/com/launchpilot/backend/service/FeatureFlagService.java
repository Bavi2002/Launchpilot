package com.launchpilot.backend.service;

import java.util.ArrayList;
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
        return featureFlagRepository.save(newFlag);
    }
}
