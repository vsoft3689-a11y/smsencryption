package com.smsencryption.dto;

import com.smsencryption.entity.EncryptionKey;

import java.time.LocalDateTime;

public class KeyResponse {
    
    private Long id;
    private String keyName;
    private String keyHash;
    private Boolean isActive;
    private LocalDateTime createdAt;
    // private LocalDateTime lastUsedAt;
    private Long usageCount;
    
    public KeyResponse() {}
    
    public KeyResponse(EncryptionKey key) {
        this.id = key.getId();
        this.keyName = key.getKeyName();
        this.keyHash = key.getKeyHash();
        this.isActive = key.getIsActive();
        this.createdAt = key.getCreatedAt();
        // this.lastUsedAt = key.getLastUsedAt();
        this.usageCount = key.getUsageCount();
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getKeyName() {
        return keyName;
    }
    
    public void setKeyName(String keyName) {
        this.keyName = keyName;
    }
    
    public String getKeyHash() {
        return keyHash;
    }
    
    public void setKeyHash(String keyHash) {
        this.keyHash = keyHash;
    }
    
    public Boolean getIsActive() {
        return isActive;
    }
    
    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    // public LocalDateTime getLastUsedAt() {
    //     return lastUsedAt;
    // }
    
    // public void setLastUsedAt(LocalDateTime lastUsedAt) {
    //     this.lastUsedAt = lastUsedAt;
    // }
    
    public Long getUsageCount() {
        return usageCount;
    }
    
    public void setUsageCount(Long usageCount) {
        this.usageCount = usageCount;
    }
}
