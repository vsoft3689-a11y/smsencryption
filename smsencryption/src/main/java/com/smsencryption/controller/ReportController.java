package com.smsencryption.controller;

import com.smsencryption.dto.ReportRequest;
import com.smsencryption.dto.ReportResponse;
import com.smsencryption.service.ReportService;
import com.smsencryption.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportController {
    
    @Autowired
    private ReportService reportService;
    
    @Autowired
    private UserService userService;
    
    @PostMapping("/create")
    @PreAuthorize("hasRole('RECEIVER')")
    public ResponseEntity<?> createReport(@Valid @RequestBody ReportRequest request) {
        try {
            com.smsencryption.entity.User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            
            ReportResponse response = reportService.createReport(currentUser, request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getPendingReports() {
        try {
            List<ReportResponse> reports = reportService.getPendingReports();
            return ResponseEntity.ok(reports);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error fetching reports: " + e.getMessage());
        }
    }
    
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllReports() {
        try {
            List<ReportResponse> reports = reportService.getAllReports();
            return ResponseEntity.ok(reports);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error fetching reports: " + e.getMessage());
        }
    }
    
    @PostMapping("/{reportId}/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> resolveReport(
            @PathVariable Long reportId,
            @RequestParam("action") String action) {
        try {
            com.smsencryption.entity.User admin = userService.getCurrentUser();
            if (admin == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            
            ReportResponse response = reportService.resolveReport(reportId, action, admin);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}

