package com.smsencryption.service;

import com.smsencryption.dto.ActivityLog;
import com.smsencryption.dto.UserInfo;
import com.smsencryption.dto.UserManagementRequest;
import com.smsencryption.entity.SMS;
import com.smsencryption.entity.User;
import com.smsencryption.repository.SMSRepository;
import com.smsencryption.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private SMSRepository smsRepository;
    
    public List<UserInfo> getAllUsers() {
        List<User> users = userRepository.findAll();
        return users.stream().map(user -> {
            UserInfo info = new UserInfo();
            info.setId(user.getId());
            info.setFirstName(user.getFirstName());
            info.setLastName(user.getLastName());
            info.setEmail(user.getEmail());
            info.setPhone(user.getPhone());
            info.setRole(user.getRole().name());
            info.setIsActive(user.getIsActive());
            info.setCreatedAt(user.getCreatedAt());
            
            // Count messages sent by this user
            Long messageCount = smsRepository.countByUserId(user.getId());
            info.setMessageCount(messageCount);
            
            return info;
        }).collect(Collectors.toList());
    }
    
    public UserInfo getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        UserInfo info = new UserInfo();
        info.setId(user.getId());
        info.setFirstName(user.getFirstName());
        info.setLastName(user.getLastName());
        info.setEmail(user.getEmail());
        info.setPhone(user.getPhone());
        info.setRole(user.getRole().name());
        info.setIsActive(user.getIsActive());
        info.setCreatedAt(user.getCreatedAt());
        
        Long messageCount = smsRepository.countByUserId(user.getId());
        info.setMessageCount(messageCount);
        
        return info;
    }
    
    public UserInfo manageUser(UserManagementRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        String action = request.getAction();
        if (action != null) {
            switch (action.toLowerCase()) {
                case "activate":
                case "unblock":
                    user.setIsActive(true);
                    break;
                case "deactivate":
                case "block":
                    user.setIsActive(false);
                    break;
                default:
                    throw new RuntimeException("Invalid action: " + action);
            }
        } else if (request.getIsActive() != null) {
            user.setIsActive(request.getIsActive());
        }
        
        user = userRepository.save(user);
        
        UserInfo info = new UserInfo();
        info.setId(user.getId());
        info.setFirstName(user.getFirstName());
        info.setLastName(user.getLastName());
        info.setEmail(user.getEmail());
        info.setPhone(user.getPhone());
        info.setRole(user.getRole().name());
        info.setIsActive(user.getIsActive());
        info.setCreatedAt(user.getCreatedAt());
        
        Long messageCount = smsRepository.countByUserId(user.getId());
        info.setMessageCount(messageCount);
        
        return info;
    }
    
    public Long getTotalUsers() {
        // Exclude admin users from count
        return userRepository.countByRoleNot(User.Role.ADMIN);
    }
    
    public Long getTotalMessages() {
        return smsRepository.count();
    }
    
    public Long getActiveUsers() {
        // Exclude admin users from active users count
        return userRepository.countByIsActiveTrueAndRoleNot(User.Role.ADMIN);
    }
    
    public List<ActivityLog> getSystemActivityLogs() {
        List<ActivityLog> logs = new ArrayList<>();
        
        // Get recent users (as registration activity)
        List<User> recentUsers = userRepository.findAll().stream()
            .sorted((u1, u2) -> u2.getCreatedAt().compareTo(u1.getCreatedAt()))
            .limit(20)
            .collect(Collectors.toList());
        
        for (User user : recentUsers) {
            ActivityLog log = new ActivityLog();
            log.setActivityType("REGISTER");
            log.setDescription("User registered: " + user.getFirstName() + " " + user.getLastName());
            log.setUserId(user.getId().toString());
            log.setUserEmail(user.getEmail());
            log.setTimestamp(user.getCreatedAt());
            logs.add(log);
        }
        
        // Get recent SMS messages (as send activity)
        List<SMS> recentSMS = smsRepository.findAll().stream()
            .sorted((s1, s2) -> {
                LocalDateTime t1 = s1.getSentAt() != null ? s1.getSentAt() : s1.getCreatedAt();
                LocalDateTime t2 = s2.getSentAt() != null ? s2.getSentAt() : s2.getCreatedAt();
                return t2.compareTo(t1);
            })
            .limit(20)
            .collect(Collectors.toList());
        
        for (SMS sms : recentSMS) {
            ActivityLog log = new ActivityLog();
            log.setActivityType("SEND_SMS");
            log.setDescription("SMS sent to " + sms.getRecipientPhone() + " (Status: " + sms.getStatus() + ")");
            log.setUserId(sms.getUser().getId().toString());
            log.setUserEmail(sms.getUser().getEmail());
            log.setTimestamp(sms.getSentAt() != null ? sms.getSentAt() : sms.getCreatedAt());
            logs.add(log);
        }
        
        // Sort all logs by timestamp descending
        logs.sort((l1, l2) -> l2.getTimestamp().compareTo(l1.getTimestamp()));
        
        return logs.stream().limit(50).collect(Collectors.toList());
    }
    
    /**
     * Check if a user is suspicious based on the same criteria used in getSuspiciousUsers
     * @param user The user to check
     * @return true if user is suspicious, false otherwise
     */
    public boolean isUserSuspicious(User user) {
        // Exclude admin users
        if (user.getRole() == User.Role.ADMIN) {
            return false;
        }
        
        // Check if user is inactive (blocked by admin)
        if (!user.getIsActive()) {
            return true; // Inactive/blocked users are suspicious
        }
        
        Long userId = user.getId();
        Long totalMessages = smsRepository.countByUserId(userId);
        
        // Skip users with no messages
        if (totalMessages == 0) {
            return false;
        }
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime last24Hours = now.minusHours(24);
        LocalDateTime last1Minute = now.minusMinutes(1);
        
        // Check for >50 messages in last 24 hours
        Long messagesLast24Hours = smsRepository.countByUserIdAndCreatedAtAfter(userId, last24Hours);
        if (messagesLast24Hours > 50) {
            return true;
        }
        
        // Check failure rate >20%
        Long failedMessages = smsRepository.countByUserIdAndStatus(userId, SMS.Status.FAILED);
        double failureRate = (failedMessages.doubleValue() / totalMessages.doubleValue()) * 100;
        if (failureRate > 20) {
            return true;
        }
        
        // Check for rapid sending: 2+ messages in 1 minute
        // This matches the blocking logic in sendSMS which blocks at 2+ messages
        List<SMS> messagesLastMinute = smsRepository.findByUserIdAndCreatedAtAfter(userId, last1Minute);
        if (messagesLastMinute.size() >= 2) {
            return true; // User has sent 2+ messages in 1 minute, mark as suspicious
        }
        
        return false;
    }
    
    public List<UserInfo> getSuspiciousUsers() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime last24Hours = now.minusHours(24);
        LocalDateTime last1Minute = now.minusMinutes(1);
        
        List<User> allUsers = userRepository.findAll();
        
        return allUsers.stream()
            .filter(user -> {
                // 1. Exclude admin users
                if (user.getRole() == User.Role.ADMIN) {
                    return false;
                }
                
                // 2. Check if user is inactive
                if (!user.getIsActive()) {
                    return true; // Inactive users are suspicious
                }
                
                Long userId = user.getId();
                Long totalMessages = smsRepository.countByUserId(userId);
                
                // Skip users with no messages
                if (totalMessages == 0) {
                    return false;
                }
                
                // 3. Check for >50 messages in last 24 hours
                Long messagesLast24Hours = smsRepository.countByUserIdAndCreatedAtAfter(userId, last24Hours);
                if (messagesLast24Hours > 50) {
                    return true;
                }
                
                // 4. Check failure rate >20%
                Long failedMessages = smsRepository.countByUserIdAndStatus(userId, SMS.Status.FAILED);
                double failureRate = (failedMessages.doubleValue() / totalMessages.doubleValue()) * 100;
                if (failureRate > 20) {
                    return true;
                }
                
                // 5. Check for rapid sending: 2+ messages in 1 minute (user will be blocked from sending 3rd)
                List<SMS> messagesLastMinute = smsRepository.findByUserIdAndCreatedAtAfter(userId, last1Minute);
                
                // If user sent 2+ messages in the last 1 minute, flag as suspicious
                // This matches the blocking logic in sendSMS which blocks at 2+ messages
                if (messagesLastMinute.size() >= 2) {
                    return true;
                }
                
                return false;
            })
            .map(user -> {
                UserInfo info = new UserInfo();
                info.setId(user.getId());
                info.setFirstName(user.getFirstName());
                info.setLastName(user.getLastName());
                info.setEmail(user.getEmail());
                info.setPhone(user.getPhone());
                info.setRole(user.getRole().name());
                info.setIsActive(user.getIsActive());
                info.setCreatedAt(user.getCreatedAt());
                Long messageCount = smsRepository.countByUserId(user.getId());
                info.setMessageCount(messageCount);
                return info;
            })
            .collect(Collectors.toList());
    }
}

