package com.smsencryption.dto;

public class UserManagementRequest {
    private Long userId;
    private Boolean isActive;
    private String action; // "activate", "deactivate", "block", "unblock"
    
    public UserManagementRequest() {}
    
    public Long getUserId() {
        return userId;
    }
    
    public void setUserId(Long userId) {
        this.userId = userId;
    }
    
    public Boolean getIsActive() {
        return isActive;
    }
    
    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
    
    public String getAction() {
        return action;
    }
    
    public void setAction(String action) {
        this.action = action;
    }
}

