package com.launchpilot.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "feature_flags")
public class FeatureFlag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String key;
    private String name;
    private boolean enabled;
    private int rolloutPercentage;

    @ManyToOne
    @JoinColumn(name="project_id")
    private Project project;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EnvironmentType environment = EnvironmentType.DEVELOPMENT;
    
    // public FeatureFlag(Long id, String key, String name,boolean enabled, int rolloutPercentage){
    //     this.id  = id;
    //     this.key = key;
    //     this.name = name;
    //     this.enabled = enabled;
    //     this.rolloutPercentage = rolloutPercentage; 
    // }

    public Long getId(){
        return id;
    }

    public void setId(Long id){
        this.id = id;
    }

    public String getKey(){
        return key;
    }

    public void setKey(String key){
        this.key = key;
    }

    public String getName(){
        return name;
    }

    public void setName(String name){
        this.name = name;
    }

    public boolean isEnabled(){
        return enabled;
    }

    public void setEnabled(boolean enabled){
        this.enabled = enabled;
    }

    public int getRolloutPercentage(){
        return rolloutPercentage;
    }

    public void setRolloutPercentage(int rolloutPercentage){
        this.rolloutPercentage = rolloutPercentage;
    }

    public Project getProject(){
        return project;
    }

    public void setProject(Project project){
        this.project = project;
    }

    public EnvironmentType getEnvironmentType(){
        return environment;
    }

    public void setEnvironmentType(EnvironmentType environment){
        this.environment = environment;
    }
}
