package com.smsencryption.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

@Entity
@Table(name = "sms_messages")
public class SMS {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @NotBlank
    @Size(max = 20)
    @Column(name = "recipient_phone")
    private String recipientPhone;
    
    @jakarta.validation.constraints.Email
    @Size(max = 100)
    @Column(name = "recipient_email")
    private String recipientEmail;
    
    @NotBlank
    @Column(name = "original_message", columnDefinition = "TEXT")
    private String originalMessage;
    
    @NotBlank
    @Column(name = "encrypted_message", columnDefinition = "TEXT")
    private String encryptedMessage;
    
    // @Column(name = "encryption_key_id")
    // private Long encryptionKeyId;
    
    @Column(name = "encryption_key_display", columnDefinition = "TEXT")
    private String encryptionKeyDisplay; // Store the actual key used for display/sharing purposes
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private Status status = Status.PENDING;
    
    @Column(name = "sent_at")
    private LocalDateTime sentAt;
    
    @Column(name = "delivered_at")
    private LocalDateTime deliveredAt;
    
    // @Column(name = "read_at")
    // private LocalDateTime readAt;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // @Column(name = "error_message")
    // private String errorMessage;
    
    public enum Status {
        PENDING, SENT, DELIVERED, READ, FAILED
    }
    
    public SMS() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    public SMS(User user, String recipientPhone, String originalMessage, String encryptedMessage, Long encryptionKeyId) {
        this();
        this.user = user;
        this.recipientPhone = recipientPhone;
        this.originalMessage = originalMessage;
        this.encryptedMessage = encryptedMessage;
        // this.encryptionKeyId = encryptionKeyId;
    }
    
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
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
    
    public String getRecipientPhone() {
        return recipientPhone;
    }
    
    public void setRecipientPhone(String recipientPhone) {
        this.recipientPhone = recipientPhone;
    }
    
    public String getRecipientEmail() {
        return recipientEmail;
    }
    
    public void setRecipientEmail(String recipientEmail) {
        this.recipientEmail = recipientEmail;
    }
    
    public String getOriginalMessage() {
        return originalMessage;
    }
    
    public void setOriginalMessage(String originalMessage) {
        this.originalMessage = originalMessage;
    }
    
    public String getEncryptedMessage() {
        return encryptedMessage;
    }
    
    public void setEncryptedMessage(String encryptedMessage) {
        this.encryptedMessage = encryptedMessage;
    }
    
    // public Long getEncryptionKeyId() {
    //     return encryptionKeyId;
    // }
    
    // public void setEncryptionKeyId(Long encryptionKeyId) {
    //     this.encryptionKeyId = encryptionKeyId;
    // }
    
    public String getEncryptionKeyDisplay() {
        return encryptionKeyDisplay;
    }
    
    public void setEncryptionKeyDisplay(String encryptionKeyDisplay) {
        this.encryptionKeyDisplay = encryptionKeyDisplay;
    }
    
    public Status getStatus() {
        return status;
    }
    
    public void setStatus(Status status) {
        this.status = status;
    }
    
    public LocalDateTime getSentAt() {
        return sentAt;
    }
    
    public void setSentAt(LocalDateTime sentAt) {
        this.sentAt = sentAt;
    }
    
    public LocalDateTime getDeliveredAt() {
        return deliveredAt;
    }
    
    public void setDeliveredAt(LocalDateTime deliveredAt) {
        this.deliveredAt = deliveredAt;
    }
    
    // public LocalDateTime getReadAt() {
    //     return readAt;
    // }
    
    // public void setReadAt(LocalDateTime readAt) {
    //     this.readAt = readAt;
    // }
    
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
    
    // public String getErrorMessage() {
    //     return errorMessage;
    // }
    
    // public void setErrorMessage(String errorMessage) {
    //     this.errorMessage = errorMessage;
    // }
}
