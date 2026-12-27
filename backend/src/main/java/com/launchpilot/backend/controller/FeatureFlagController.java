package com.launchpilot.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.launchpilot.backend.model.FeatureFlag;
import com.launchpilot.backend.service.FeatureFlagService;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/flags")
public class FeatureFlagController {

    private final FeatureFlagService featureFlagService;

    public FeatureFlagController(FeatureFlagService featureFlagService) {
        this.featureFlagService = featureFlagService;
    }

    @GetMapping
    public List<FeatureFlag> getAllFlags() {
        return featureFlagService.getAllFlags();
    }

    @GetMapping("/{id}")
    public ResponseEntity<FeatureFlag> getFlagById(@PathVariable Long id) {
        FeatureFlag flag = featureFlagService.getFlagById(id);

        if (flag == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(flag);
    }

    @PostMapping
    public ResponseEntity<FeatureFlag> createFlag(@RequestBody FeatureFlag newFlag) {
        try {
            FeatureFlag created = featureFlagService.createFlag(newFlag);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<FeatureFlag> toggleFlag(@PathVariable Long id) {
        FeatureFlag toggled = featureFlagService.toggleFlag(id);
        if (toggled == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(toggled);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFlag(@PathVariable Long id) {
        boolean deleted = featureFlagService.deleteFlag(id);
        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{key}/evaluate")
    public ResponseEntity<Boolean> evaluateFlag(@PathVariable String key, @RequestParam String userId){        
        boolean result = featureFlagService.evaluateFlag(key, userId);
        return ResponseEntity.ok(result);
    }

}
