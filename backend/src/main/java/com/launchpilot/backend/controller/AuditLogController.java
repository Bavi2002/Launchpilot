package com.launchpilot.backend.controller;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.launchpilot.backend.model.AuditLog;
import com.launchpilot.backend.repository.AuditLogRepository;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class AuditLogController {
    private AuditLogRepository auditLogRepository;

    public AuditLogController(AuditLogRepository auditLogRepository){
        this.auditLogRepository = auditLogRepository;
    }

    @GetMapping("/api/audit-logs")
    public List<AuditLog> getAllLog(){
        return auditLogRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

}
