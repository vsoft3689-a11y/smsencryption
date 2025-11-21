package com.smsencryption.service;

import com.smsencryption.dto.EncryptionRequest;
import com.smsencryption.dto.EncryptionResponse;
import com.smsencryption.dto.KeyGenerationRequest;
import com.smsencryption.dto.KeyResponse;
import com.smsencryption.entity.EncryptionKey;
import com.smsencryption.entity.User;
import com.smsencryption.repository.EncryptionKeyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EncryptionService {
    
    @Value("${encryption.algorithm}")
    private String algorithm;
    
    @Value("${encryption.keySize}")
    private int keySize;
    
    @Value("${encryption.transformation}")
    private String transformation;
    
    @Autowired
    private EncryptionKeyRepository encryptionKeyRepository;
    
    public KeyResponse generateKey(User user, KeyGenerationRequest request) {
        try {
            // Generate AES-256 key
            KeyGenerator keyGenerator = KeyGenerator.getInstance(algorithm);
            keyGenerator.init(keySize);
            SecretKey secretKey = keyGenerator.generateKey();
            
            // Convert key to string for storage
            String keyString = Base64.getEncoder().encodeToString(secretKey.getEncoded());
            
            // Create hash for identification
            String keyHash = createKeyHash(keyString);
            
            // Save encrypted key to database
            EncryptionKey encryptionKey = new EncryptionKey(
                user,
                request.getKeyName(),
                keyString, // In production, this should be encrypted with a master key
                keyHash
            );
            
            encryptionKey = encryptionKeyRepository.save(encryptionKey);
            
            return new KeyResponse(encryptionKey);
            
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate encryption key", e);
        }
    }
    
    public EncryptionResponse encrypt(EncryptionRequest request) {
        try {
            // For demo purposes, we'll use the provided key directly
            // In production, you'd retrieve the key from the database using keyId
            byte[] keyBytes = Base64.getDecoder().decode(request.getKey());
            SecretKeySpec secretKeySpec = new SecretKeySpec(keyBytes, algorithm);
            
            // Generate random IV
            byte[] iv = new byte[16];
            new SecureRandom().nextBytes(iv);
            IvParameterSpec ivSpec = new IvParameterSpec(iv);
            
            // Encrypt
            Cipher cipher = Cipher.getInstance(transformation);
            cipher.init(Cipher.ENCRYPT_MODE, secretKeySpec, ivSpec);
            
            byte[] encryptedBytes = cipher.doFinal(request.getPlaintext().getBytes(StandardCharsets.UTF_8));
            
            // Combine IV and encrypted data
            byte[] combined = new byte[iv.length + encryptedBytes.length];
            System.arraycopy(iv, 0, combined, 0, iv.length);
            System.arraycopy(encryptedBytes, 0, combined, iv.length, encryptedBytes.length);
            
            String encryptedText = Base64.getEncoder().encodeToString(combined);
            
            return new EncryptionResponse(encryptedText, null, algorithm + "-" + keySize);
            
        } catch (Exception e) {
            throw new RuntimeException("Encryption failed", e);
        }
    }
    
    public String decrypt(String encryptedText, String key) {
        try {
            byte[] keyBytes = Base64.getDecoder().decode(key);
            SecretKeySpec secretKeySpec = new SecretKeySpec(keyBytes, algorithm);
            
            byte[] combined = Base64.getDecoder().decode(encryptedText);
            
            // Extract IV and encrypted data
            byte[] iv = new byte[16];
            byte[] encryptedBytes = new byte[combined.length - 16];
            System.arraycopy(combined, 0, iv, 0, 16);
            System.arraycopy(combined, 16, encryptedBytes, 0, encryptedBytes.length);
            
            IvParameterSpec ivSpec = new IvParameterSpec(iv);
            
            // Decrypt
            Cipher cipher = Cipher.getInstance(transformation);
            cipher.init(Cipher.DECRYPT_MODE, secretKeySpec, ivSpec);
            
            byte[] decryptedBytes = cipher.doFinal(encryptedBytes);
            return new String(decryptedBytes, StandardCharsets.UTF_8);
            
        } catch (Exception e) {
            throw new RuntimeException("Decryption failed", e);
        }
    }
    
    public List<KeyResponse> getUserKeys(User user) {
        return encryptionKeyRepository.findByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(KeyResponse::new)
                .collect(Collectors.toList());
    }
    
    public List<KeyResponse> getActiveUserKeys(User user) {
        return encryptionKeyRepository.findByUserAndIsActiveTrueOrderByCreatedAtDesc(user)
                .stream()
                .map(KeyResponse::new)
                .collect(Collectors.toList());
    }
    
    public void deactivateKey(User user, Long keyId) {
        EncryptionKey key = encryptionKeyRepository.findByUserAndIdAndIsActiveTrue(user, keyId)
                .orElseThrow(() -> new RuntimeException("Key not found or already inactive"));
        
        key.setIsActive(false);
        encryptionKeyRepository.save(key);
    }
    
    private String createKeyHash(String key) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(key.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Failed to create key hash", e);
        }
    }
}
