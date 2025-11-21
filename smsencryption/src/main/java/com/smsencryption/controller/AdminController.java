package com.smsencryption.controller;

import com.smsencryption.dto.UserInfo;
import com.smsencryption.dto.UserManagementRequest;
import com.smsencryption.service.AdminService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {
    
    @Autowired
    private AdminService adminService;
    
    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllUsers(HttpServletRequest request) {
        try {
            List<UserInfo> users = adminService.getAllUsers();
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error fetching users: " + e.getMessage());
        }
    }
    
    @GetMapping("/users/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getUserById(@PathVariable Long userId) {
        try {
            UserInfo user = adminService.getUserById(userId);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error fetching user: " + e.getMessage());
        }
    }
    
    @PostMapping("/users/manage")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> manageUser(@RequestBody UserManagementRequest request) {
        try {
            UserInfo user = adminService.manageUser(request);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error managing user: " + e.getMessage());
        }
    }
    
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getStats() {
        try {
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalUsers", adminService.getTotalUsers());
            stats.put("activeUsers", adminService.getActiveUsers());
            stats.put("totalMessages", adminService.getTotalMessages());
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error fetching stats: " + e.getMessage());
        }
    }
    
    @GetMapping("/activity-logs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getActivityLogs() {
        try {
            List<com.smsencryption.dto.ActivityLog> logs = adminService.getSystemActivityLogs();
            return ResponseEntity.ok(logs);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error fetching activity logs: " + e.getMessage());
        }
    }
    
    @GetMapping("/suspicious-users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getSuspiciousUsers() {
        try {
            List<com.smsencryption.dto.UserInfo> users = adminService.getSuspiciousUsers();
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error fetching suspicious users: " + e.getMessage());
        }
    }
}

