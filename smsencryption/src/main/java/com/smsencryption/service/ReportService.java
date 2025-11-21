package com.smsencryption.service;

import com.smsencryption.dto.ReportRequest;
import com.smsencryption.dto.ReportResponse;
import com.smsencryption.entity.Report;
import com.smsencryption.entity.User;
import com.smsencryption.repository.ReportRepository;
import com.smsencryption.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ReportService {
    
    @Autowired
    private ReportRepository reportRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    public ReportResponse createReport(User reporter, ReportRequest request) {
        // Validate that reporter is a receiver
        if (reporter.getRole() != User.Role.RECEIVER) {
            throw new RuntimeException("Only receivers can report users");
        }
        
        // Get the reported user
        User reportedUser = userRepository.findById(request.getReportedUserId())
                .orElseThrow(() -> new RuntimeException("Reported user not found"));
        
        // Validate that reported user is a sender
        if (reportedUser.getRole() != User.Role.SENDER) {
            throw new RuntimeException("Can only report senders");
        }
        
        // Check if there's already a pending report for this user by this reporter
        if (reportRepository.existsByReporterAndReportedUserAndStatus(
                reporter, reportedUser, Report.Status.PENDING)) {
            throw new RuntimeException("You have already reported this user. Please wait for admin review.");
        }
        
        // Create the report
        Report report = new Report(reporter, reportedUser, request.getReason());
        report = reportRepository.save(report);
        
        return new ReportResponse(report);
    }
    
    public List<ReportResponse> getPendingReports() {
        List<Report> reports = reportRepository.findByStatusWithUsers(Report.Status.PENDING);
        return reports.stream()
                .map(ReportResponse::new)
                .collect(Collectors.toList());
    }
    
    public List<ReportResponse> getAllReports() {
        List<Report> reports = reportRepository.findAllWithUsers();
        return reports.stream()
                .map(ReportResponse::new)
                .collect(Collectors.toList());
    }
    
    public ReportResponse resolveReport(Long reportId, String action, User admin) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Report not found"));
        
        if (report.getStatus() != Report.Status.PENDING) {
            throw new RuntimeException("Report has already been resolved");
        }
        
        if ("approve".equalsIgnoreCase(action) || "block".equalsIgnoreCase(action)) {
            // Block the reported user
            User reportedUser = report.getReportedUser();
            reportedUser.setIsActive(false);
            userRepository.save(reportedUser);
            
            report.setStatus(Report.Status.APPROVED); // Report approved = user blocked
        } else if ("reject".equalsIgnoreCase(action) || "approve_user".equalsIgnoreCase(action)) {
            // Approve the reported user (keep them active, reject the report)
            User reportedUser = report.getReportedUser();
            reportedUser.setIsActive(true);
            userRepository.save(reportedUser);
            
            report.setStatus(Report.Status.REJECTED); // Report rejected = user approved
        } else {
            throw new RuntimeException("Invalid action. Use 'block' or 'approve_user'");
        }
        
        report.setResolvedBy(admin);
        report.setResolvedAt(LocalDateTime.now());
        report = reportRepository.save(report);
        
        return new ReportResponse(report);
    }
}

