package com.smsencryption.dto;

import com.smsencryption.entity.SMS;

import java.time.LocalDateTime;

public class SMSResponse {
    
    private Long id;
    private String recipientPhone;
    private String recipientEmail;
    private String originalMessage;
    private String encryptedMessage;
    private String encryptionKeyDisplay; // The encryption key used (for display/sharing)
    private Long senderId; // Sender's user ID (for reporting)
    private String senderEmail; // Sender's email for display
    private String senderName; // Sender's name for display
    private SMS.Status status;
    private LocalDateTime sentAt;
    private LocalDateTime deliveredAt;
    // private LocalDateTime readAt;
    private LocalDateTime createdAt;
    // private String errorMessage;
    
    public SMSResponse() {}
    
    public SMSResponse(SMS sms) {
        this.id = sms.getId();
        this.recipientPhone = sms.getRecipientPhone();
        this.recipientEmail = sms.getRecipientEmail();
        this.originalMessage = sms.getOriginalMessage();
        this.encryptedMessage = sms.getEncryptedMessage();
        this.encryptionKeyDisplay = sms.getEncryptionKeyDisplay();
        this.senderId = sms.getUser() != null ? sms.getUser().getId() : null;
        this.senderEmail = sms.getUser() != null ? sms.getUser().getEmail() : null;
        this.senderName = sms.getUser() != null ? (sms.getUser().getFirstName() + " " + sms.getUser().getLastName()).trim() : null;
        this.status = sms.getStatus();
        this.sentAt = sms.getSentAt();
        this.deliveredAt = sms.getDeliveredAt();
        // this.readAt = sms.getReadAt();
        this.createdAt = sms.getCreatedAt();
        // this.errorMessage = sms.getErrorMessage();
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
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
    
    public SMS.Status getStatus() {
        return status;
    }
    
    public void setStatus(SMS.Status status) {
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
    
    // public String getErrorMessage() {
    //     return errorMessage;
    // }
    
    // public void setErrorMessage(String errorMessage) {
    //     this.errorMessage = errorMessage;
    // }
    
    public String getEncryptionKeyDisplay() {
        return encryptionKeyDisplay;
    }
    
    public void setEncryptionKeyDisplay(String encryptionKeyDisplay) {
        this.encryptionKeyDisplay = encryptionKeyDisplay;
    }
    
    public String getSenderEmail() {
        return senderEmail;
    }
    
    public void setSenderEmail(String senderEmail) {
        this.senderEmail = senderEmail;
    }
    
    public String getSenderName() {
        return senderName;
    }
    
    public void setSenderName(String senderName) {
        this.senderName = senderName;
    }
    
    public Long getSenderId() {
        return senderId;
    }
    
    public void setSenderId(Long senderId) {
        this.senderId = senderId;
    }
}
