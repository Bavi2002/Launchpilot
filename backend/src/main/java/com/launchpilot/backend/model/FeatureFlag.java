package com.launchpilot.backend.model;

public class FeatureFlag {

    private Long id;
    private String key;
    private String name;
    private boolean enabled;
    private int rolloutPercentage;
    
    public FeatureFlag(Long id, String key, String name,boolean enabled, int rolloutPercentage){
        this.id  = id;
        this.key = key;
        this.name = name;
        this.enabled = enabled;
        this.rolloutPercentage = rolloutPercentage; 
    }

    public Long getId(){
        return id;
    }

    public void setId(Long id){
        this.id = id;
    }

    public String getKey(){
        return key;
    }

    public void seKey(String key){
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
}
