package com.launchpilot.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.launchpilot.backend.model.AuditLog;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

}
