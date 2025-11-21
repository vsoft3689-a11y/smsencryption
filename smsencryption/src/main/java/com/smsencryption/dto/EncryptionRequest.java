package com.smsencryption.dto;

import jakarta.validation.constraints.NotBlank;

public class EncryptionRequest {
    
    @NotBlank
    private String plaintext;
    
    @NotBlank
    private String key;
    
    public EncryptionRequest() {}
    
    public EncryptionRequest(String plaintext, String key) {
        this.plaintext = plaintext;
        this.key = key;
    }
    
    public String getPlaintext() {
        return plaintext;
    }
    
    public void setPlaintext(String plaintext) {
        this.plaintext = plaintext;
    }
    
    public String getKey() {
        return key;
    }
    
    public void setKey(String key) {
        this.key = key;
    }
}
