package com.smsencryption.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class KeyGenerationRequest {
    
    @NotBlank
    @Size(max = 100)
    private String keyName;
    
    public KeyGenerationRequest() {}
    
    public KeyGenerationRequest(String keyName) {
        this.keyName = keyName;
    }
    
    public String getKeyName() {
        return keyName;
    }
    
    public void setKeyName(String keyName) {
        this.keyName = keyName;
    }
}
