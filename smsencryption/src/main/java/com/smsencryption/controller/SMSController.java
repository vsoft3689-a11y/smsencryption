package com.smsencryption.controller;

import com.smsencryption.dto.SMSRequest;
import com.smsencryption.dto.SMSResponse;
import com.smsencryption.entity.SMS;
import com.smsencryption.entity.User;
import com.smsencryption.service.SMSService;
import com.smsencryption.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sms")
@CrossOrigin(origins = "*")
public class SMSController {
    
    @Autowired
    private SMSService smsService;
    
    @Autowired
    private UserService userService;
    
    @PostMapping("/send")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> sendSMS(@Valid @RequestBody SMSRequest request) {
        try {
            User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            
            SMSResponse response = smsService.sendSMS(currentUser, request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @GetMapping("/messages")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> getUserMessages() {
        try {
            User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            
            List<SMSResponse> messages = smsService.getUserMessages(currentUser);
            return ResponseEntity.ok(messages);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @GetMapping("/messages/received")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> getReceivedMessages() {
        try {
            User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            List<SMSResponse> messages = smsService.getMessagesForRecipient(currentUser);
            return ResponseEntity.ok(messages);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @GetMapping("/messages/{id}")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> getMessage(@PathVariable Long id) {
        try {
            User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            
            SMSResponse message = smsService.getMessageById(currentUser, id);
            return ResponseEntity.ok(message);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @GetMapping("/messages/status/{status}")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> getMessagesByStatus(@PathVariable SMS.Status status) {
        try {
            User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            
            List<SMSResponse> messages = smsService.getUserMessagesByStatus(currentUser, status);
            return ResponseEntity.ok(messages);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/messages/{id}/status")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestParam("status") String status) {
        try {
            SMS.Status newStatus = SMS.Status.valueOf(status.toUpperCase());
            smsService.updateMessageStatus(id, newStatus);
            return ResponseEntity.ok("Status updated");
        } catch (IllegalArgumentException iae) {
            return ResponseEntity.badRequest().body("Invalid status. Use PENDING, SENT, DELIVERED, READ, or FAILED.");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/messages/{id}/decrypt")
    @PreAuthorize("hasAnyRole('SENDER','RECEIVER','ADMIN')")
    public ResponseEntity<?> decryptMessage(@PathVariable Long id, @RequestBody com.smsencryption.dto.DecryptRequest request) {
        try {
            User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            // Allow both sender and recipient to decrypt the message
            SMSResponse message = smsService.getMessageForDecryption(currentUser, id);
            String plaintext = smsService.decryptMessageContent(message, request.getKey());
            return ResponseEntity.ok(new com.smsencryption.dto.DecryptResponse(plaintext));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
