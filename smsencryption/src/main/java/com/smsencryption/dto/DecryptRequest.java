 package com.smsencryption.dto;
 
 import jakarta.validation.constraints.NotBlank;
 
 public class DecryptRequest {
 
	private String encryptedText; // Optional - if provided, will be used; otherwise backend gets it from DB

	@NotBlank
	private String key;
 
 	public DecryptRequest() {}
 
 	public DecryptRequest(String encryptedText, String key) {
 		this.encryptedText = encryptedText;
 		this.key = key;
 	}
 
 	public String getEncryptedText() { return encryptedText; }
 	public void setEncryptedText(String encryptedText) { this.encryptedText = encryptedText; }
 	public String getKey() { return key; }
 	public void setKey(String key) { this.key = key; }
 }

