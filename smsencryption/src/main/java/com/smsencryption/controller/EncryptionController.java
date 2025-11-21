package com.smsencryption.controller;

import com.smsencryption.dto.*;
import com.smsencryption.entity.User;
import com.smsencryption.service.EncryptionService;
import com.smsencryption.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/encryption")
@CrossOrigin(origins = "*")
public class EncryptionController {
    
    @Autowired
    private EncryptionService encryptionService;
    
    @Autowired
    private UserService userService;
    
    @PostMapping("/encrypt")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> encrypt(@Valid @RequestBody EncryptionRequest request) {
        try {
            EncryptionResponse response = encryptionService.encrypt(request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @PostMapping("/decrypt")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> decrypt(@Valid @RequestBody com.smsencryption.dto.DecryptRequest request) {
        try {
            String decryptedText = encryptionService.decrypt(request.getEncryptedText(), request.getKey());
            return ResponseEntity.ok(new com.smsencryption.dto.DecryptResponse(decryptedText));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @PostMapping("/keys/generate")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> generateKey(@Valid @RequestBody KeyGenerationRequest request) {
        try {
            User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }

            KeyResponse response = encryptionService.generateKey(currentUser, request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @GetMapping("/keys")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> getUserKeys() {
        try {
            User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            
            List<KeyResponse> keys = encryptionService.getUserKeys(currentUser);
            return ResponseEntity.ok(keys);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @GetMapping("/keys/active")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> getActiveKeys() {
        try {
            User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            
            List<KeyResponse> keys = encryptionService.getActiveUserKeys(currentUser);
            return ResponseEntity.ok(keys);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @PutMapping("/keys/{keyId}/deactivate")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> deactivateKey(@PathVariable Long keyId) {
        try {
            User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            
            encryptionService.deactivateKey(currentUser, keyId);
            return ResponseEntity.ok("Key deactivated successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
