package com.launchpilot.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.launchpilot.backend.model.FeatureFlag;

public interface FeatureFlagRepository extends JpaRepository<FeatureFlag, Long> {
}