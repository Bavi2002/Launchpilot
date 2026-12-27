package com.launchpilot.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.launchpilot.backend.model.Project;
import com.launchpilot.backend.service.ProjectService;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    private final ProjectService projectservice;

    public ProjectController(ProjectService projectservice){
        this.projectservice = projectservice;
    }

    @GetMapping
    public List<Project> getAllProjects(){
        return projectservice.getAllProjects();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Project> getProjectById(@PathVariable Long id){
        Project project = projectservice.getProjectById(id);
        if(project != null){
            return ResponseEntity.ok(project);
        }

        return ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Project> createProject(@RequestBody Project project){
        Project created = projectservice.createProject(project);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
