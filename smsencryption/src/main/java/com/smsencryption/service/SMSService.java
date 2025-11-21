package com.smsencryption.service;

import com.smsencryption.dto.SMSRequest;
import com.smsencryption.dto.SMSResponse;
import com.smsencryption.entity.EncryptionKey;
import com.smsencryption.entity.SMS;
import com.smsencryption.entity.User;
import com.smsencryption.repository.EncryptionKeyRepository;
import com.smsencryption.repository.SMSRepository;
import com.smsencryption.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

@Service
@Transactional
public class SMSService {
    
    @Autowired
    private SMSRepository smsRepository;
    
    @Autowired
    private EncryptionService encryptionService;
    
    @Autowired
    private EncryptionKeyRepository encryptionKeyRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @SuppressWarnings("unused")
    @Autowired
    private JavaMailSender mailSender;
    
    public SMSResponse sendSMS(User user, SMSRequest request) {
        try {
            // Check if user is blocked (inactive) - block them from sending messages
            if (!user.getIsActive()) {
                throw new RuntimeException("You are a suspicious user. You can't send messages. Please contact admin.");
            }
            
            // Note: Removed rapid sending restriction - users can now send any number of messages
            // Suspicious user detection still works for admin monitoring, but doesn't block sending
            
            // Validate that recipient phone number belongs to a registered receiver
            String recipientPhone = request.getRecipientPhone();
            User recipient = userRepository.findByPhoneAndRole(recipientPhone, User.Role.RECEIVER)
                    .orElse(null);
            
            if (recipient == null) {
                throw new RuntimeException("Receiver is not registered");
            }
            
            // Check if recipient is active
            if (!recipient.getIsActive()) {
                throw new RuntimeException("Receiver is not active");
            }
            
            String keyToUse = null;
            // Long encryptionKeyId = null;
            
            // Priority: Use custom key if provided, then encryptionKeyId, then database key
            if (request.getKey() != null && !request.getKey().trim().isEmpty()) {
                // Use custom key provided by frontend
                keyToUse = request.getKey().trim();
            } 
            // else if (request.getEncryptionKeyId() != null) {
            //     // Use key from database by ID
            //     EncryptionKey encryptionKey = encryptionKeyRepository.findByUserAndIdAndIsActiveTrue(user, request.getEncryptionKeyId())
            //             .orElseThrow(() -> new RuntimeException("Encryption key not found or inactive"));
            //     keyToUse = encryptionKey.getEncryptedKey();
            //     encryptionKeyId = encryptionKey.getId();
            // } 
            else {
                // Get the most recently used active key from database
                List<EncryptionKey> activeKeys = encryptionKeyRepository.findActiveKeysByUserOrderByLastUsed(user);
                if (activeKeys.isEmpty()) {
                    throw new RuntimeException("No active encryption keys found. Please provide an encryption key or generate a key first.");
                }
                EncryptionKey encryptionKey = activeKeys.get(0);
                keyToUse = encryptionKey.getEncryptedKey();
                // encryptionKeyId = encryptionKey.getId();
            }
            
            // Encrypt the message
            String encryptedMessage = encryptionService.encrypt(
                new com.smsencryption.dto.EncryptionRequest(request.getMessage(), keyToUse)
            ).getEncryptedText();
            
            // Create SMS record - store the key used for display purposes
            SMS sms = new SMS(
                user,
                request.getRecipientPhone(),
                request.getMessage(),
                encryptedMessage,
                null // encryptionKeyId // Can be null if using custom key
            );
            
            // Set recipient email if provided
            if (request.getRecipientEmail() != null && !request.getRecipientEmail().trim().isEmpty()) {
                sms.setRecipientEmail(request.getRecipientEmail().trim());
            }
            
            // Store the encryption key for display/sharing 
            // Prefer user-entered display key, otherwise use the Base64 key that was used
            String displayKey = request.getKeyDisplay();
            if (displayKey == null || displayKey.trim().isEmpty()) {
                displayKey = keyToUse; // Fallback to Base64 key if no display key provided
            }
            sms.setEncryptionKeyDisplay(displayKey);
            
            sms = smsRepository.save(sms);
            
            // Simulate SMS sending (in production, integrate with SMS gateway)
            sendSMSNotification(sms);
            
            // Update key usage if using database key
            // if (encryptionKeyId != null) {
            //     EncryptionKey encryptionKey = encryptionKeyRepository.findById(encryptionKeyId)
            //             .orElse(null);
            //     if (encryptionKey != null) {
            //         encryptionKey.incrementUsage();
            //         encryptionKeyRepository.save(encryptionKey);
            //     }
            // }
            
            return new SMSResponse(sms);
            
        } catch (Exception e) {
            throw new RuntimeException("Failed to send SMS: " + e.getMessage(), e);
        }
    }
    
    public List<SMSResponse> getUserMessages(User user) {
        return smsRepository.findByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(SMSResponse::new)
                .collect(Collectors.toList());
    }
    
    public List<SMSResponse> getMessagesForRecipient(User user) {
        // Use user's phone to find messages addressed to them
        // Use query that loads sender information eagerly to avoid LazyInitializationException
        return smsRepository.findByRecipientPhoneWithSender(user.getPhone())
                .stream()
                .map(SMSResponse::new)
                .collect(Collectors.toList());
    }
    
    public List<SMSResponse> getUserMessagesByStatus(User user, SMS.Status status) {
        return smsRepository.findByUserAndStatusOrderByCreatedAtDesc(user, status)
                .stream()
                .map(SMSResponse::new)
                .collect(Collectors.toList());
    }
    
    public SMSResponse getMessageById(User user, Long messageId) {
        SMS sms = smsRepository.findById(messageId)
                .orElseThrow(() -> new RuntimeException("Message not found"));
        
        if (!sms.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }
        
        return new SMSResponse(sms);
    }
    
    public SMSResponse getMessageForDecryption(User user, Long messageId) {
        SMS sms = smsRepository.findByIdWithSender(messageId);
        if (sms == null) {
            throw new RuntimeException("Message not found");
        }
        
        // Allow both sender and recipient to decrypt
        boolean isSender = sms.getUser() != null && sms.getUser().getId().equals(user.getId());
        boolean isRecipient = sms.getRecipientPhone() != null && 
                             sms.getRecipientPhone().equals(user.getPhone());
        
        if (!isSender && !isRecipient) {
            throw new RuntimeException("Access denied. You must be the sender or recipient to decrypt this message.");
        }
        
        return new SMSResponse(sms);
    }
    
    public void updateMessageStatus(Long messageId, SMS.Status status) {
        SMS sms = smsRepository.findById(messageId)
                .orElseThrow(() -> new RuntimeException("Message not found"));
        
        sms.setStatus(status);
        
        switch (status) {
            case PENDING:
                // No additional action needed for pending status
                break;
            case SENT:
                sms.setSentAt(LocalDateTime.now());
                break;
            case DELIVERED:
                sms.setDeliveredAt(LocalDateTime.now());
                break;
            case READ:
                // sms.setReadAt(LocalDateTime.now());
                break;
            case FAILED:
                // sms.setErrorMessage("SMS delivery failed");
                break;
        }
        
        smsRepository.save(sms);
    }

    public String decryptMessageContent(SMSResponse message, String key) {
        return encryptionService.decrypt(message.getEncryptedMessage(), key);
    }
    
    private void sendSMSNotification(SMS sms) {
        try {
            // In a real implementation, this would integrate with an SMS gateway
            // For demo purposes, we'll simulate with email
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo("admin@example.com"); // In production, this would be the actual recipient
            message.setSubject("SMS Notification - " + sms.getRecipientPhone());
            message.setText(String.format(
                "Encrypted SMS sent to %s\n" +
                "Original Message: %s\n" +
                "Encrypted Message: %s\n" +
                "Status: %s",
                sms.getRecipientPhone(),
                sms.getOriginalMessage(),
                sms.getEncryptedMessage(),
                sms.getStatus()
            ));
            
            // Uncomment the next line to actually send emails (requires mail configuration)
            // mailSender.send(message);
            
            // Simulate successful sending - set status to SENT
            updateMessageStatus(sms.getId(), SMS.Status.SENT);
            
            // Automatically update status to DELIVERED after a delay (3 seconds)
            scheduleStatusUpdateToDelivered(sms.getId());
            
        } catch (Exception e) {
            updateMessageStatus(sms.getId(), SMS.Status.FAILED);
            throw new RuntimeException("Failed to send SMS notification", e);
        }
    }
    
    /**
     * Asynchronously updates message status from SENT to DELIVERED after a delay
     * This simulates the delivery process
     */
    @Async
    public CompletableFuture<Void> scheduleStatusUpdateToDelivered(Long messageId) {
        try {
            // Wait 3 seconds before updating to DELIVERED status
            Thread.sleep(3000);
            
            // Update status to DELIVERED
            updateMessageStatus(messageId, SMS.Status.DELIVERED);
            
            return CompletableFuture.completedFuture(null);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return CompletableFuture.failedFuture(e);
        } catch (Exception e) {
            return CompletableFuture.failedFuture(e);
        }
    }
}
