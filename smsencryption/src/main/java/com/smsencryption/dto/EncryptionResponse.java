package com.smsencryption.dto;

public class EncryptionResponse {
    
    private String encryptedText;
    private String keyId;
    private String algorithm;
    
    public EncryptionResponse() {}
    
    public EncryptionResponse(String encryptedText, String keyId, String algorithm) {
        this.encryptedText = encryptedText;
        this.keyId = keyId;
        this.algorithm = algorithm;
    }
    
    public String getEncryptedText() {
        return encryptedText;
    }
    
    public void setEncryptedText(String encryptedText) {
        this.encryptedText = encryptedText;
    }
    
    public String getKeyId() {
        return keyId;
    }
    
    public void setKeyId(String keyId) {
        this.keyId = keyId;
    }
    
    public String getAlgorithm() {
        return algorithm;
    }
    
    public void setAlgorithm(String algorithm) {
        this.algorithm = algorithm;
    }
}
