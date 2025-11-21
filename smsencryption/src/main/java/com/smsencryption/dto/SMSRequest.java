package com.smsencryption.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class SMSRequest {
    
    @NotBlank
    @Pattern(regexp = "^\\+?[1-9]\\d{1,14}$", message = "Invalid phone number format")
    private String recipientPhone;
    
    @jakarta.validation.constraints.Email(message = "Invalid email format")
    @Size(max = 100, message = "Email too long")
    private String recipientEmail;
    
    @NotBlank
    @Size(max = 1000, message = "Message too long")
    private String message;
    
    // private Long encryptionKeyId;
    
    private String key; // Custom encryption key (Base64 format)
    
    private String keyDisplay; // User-entered key for display (passphrase or Base64)
    
    public SMSRequest() {}
    
    public SMSRequest(String recipientPhone, String message, Long encryptionKeyId) {
        this.recipientPhone = recipientPhone;
        this.message = message;
        // this.encryptionKeyId = encryptionKeyId;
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
    
    public String getMessage() {
        return message;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    // public Long getEncryptionKeyId() {
    //     return encryptionKeyId;
    // }
    
    // public void setEncryptionKeyId(Long encryptionKeyId) {
    //     this.encryptionKeyId = encryptionKeyId;
    // }
    
    public String getKey() {
        return key;
    }
    
    public void setKey(String key) {
        this.key = key;
    }
    
    public String getKeyDisplay() {
        return keyDisplay;
    }
    
    public void setKeyDisplay(String keyDisplay) {
        this.keyDisplay = keyDisplay;
    }
}
