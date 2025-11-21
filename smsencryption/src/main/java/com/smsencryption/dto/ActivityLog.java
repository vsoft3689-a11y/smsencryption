package com.smsencryption.dto;

import java.time.LocalDateTime;

public class ActivityLog {
    private Long id;
    private String activityType; // LOGIN, REGISTER, SEND_SMS, DECRYPT, BLOCK, UNBLOCK
    private String description;
    private String userId;
    private String userEmail;
    private LocalDateTime timestamp;
    private String ipAddress;
    
    public ActivityLog() {}
    
    public ActivityLog(String activityType, String description, String userId, String userEmail) {
        this.activityType = activityType;
        this.description = description;
        this.userId = userId;
        this.userEmail = userEmail;
        this.timestamp = LocalDateTime.now();
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getActivityType() {
        return activityType;
    }
    
    public void setActivityType(String activityType) {
        this.activityType = activityType;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public String getUserId() {
        return userId;
    }
    
    public void setUserId(String userId) {
        this.userId = userId;
    }
    
    public String getUserEmail() {
        return userEmail;
    }
    
    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }
    
    public LocalDateTime getTimestamp() {
        return timestamp;
    }
    
    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
    
    public String getIpAddress() {
        return ipAddress;
    }
    
    public void setIpAddress(String ipAddress) {
        this.ipAddress = ipAddress;
    }
}

