package com.smsencryption.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;

@Entity
@Table(name = "encryption_keys")
public class EncryptionKey {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @NotBlank
    @Column(name = "key_name")
    private String keyName;
    
    @NotBlank
    @Column(name = "encrypted_key", columnDefinition = "TEXT")
    private String encryptedKey;
    
    @Column(name = "key_hash")
    private String keyHash;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // @Column(name = "last_used_at")
    // private LocalDateTime lastUsedAt;
    
    @Column(name = "usage_count")
    private Long usageCount = 0L;
    
    public EncryptionKey() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    public EncryptionKey(User user, String keyName, String encryptedKey, String keyHash) {
        this();
        this.user = user;
        this.keyName = keyName;
        this.encryptedKey = encryptedKey;
        this.keyHash = keyHash;
    }
    
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
    
    public void incrementUsage() {
        this.usageCount++;
        // this.lastUsedAt = LocalDateTime.now();
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public User getUser() {
        return user;
    }
    
    public void setUser(User user) {
        this.user = user;
    }
    
    public String getKeyName() {
        return keyName;
    }
    
    public void setKeyName(String keyName) {
        this.keyName = keyName;
    }
    
    public String getEncryptedKey() {
        return encryptedKey;
    }
    
    public void setEncryptedKey(String encryptedKey) {
        this.encryptedKey = encryptedKey;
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
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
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
