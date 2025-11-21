package com.smsencryption.dto;

import com.smsencryption.entity.Report;
import java.time.LocalDateTime;

public class ReportResponse {
    
    private Long id;
    private Long reporterId;
    private String reporterName;
    private String reporterEmail;
    private Long reportedUserId;
    private String reportedUserName;
    private String reportedUserEmail;
    private String reason;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime resolvedAt;
    private String resolvedByName;
    
    public ReportResponse() {
    }
    
    public ReportResponse(Report report) {
        this.id = report.getId();
        this.reporterId = report.getReporter().getId();
        this.reporterName = report.getReporter().getFirstName() + " " + report.getReporter().getLastName();
        this.reporterEmail = report.getReporter().getEmail();
        this.reportedUserId = report.getReportedUser().getId();
        this.reportedUserName = report.getReportedUser().getFirstName() + " " + report.getReportedUser().getLastName();
        this.reportedUserEmail = report.getReportedUser().getEmail();
        this.reason = report.getReason();
        this.status = report.getStatus().name();
        this.createdAt = report.getCreatedAt();
        this.resolvedAt = report.getResolvedAt();
        if (report.getResolvedBy() != null) {
            this.resolvedByName = report.getResolvedBy().getFirstName() + " " + report.getResolvedBy().getLastName();
        }
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Long getReporterId() {
        return reporterId;
    }
    
    public void setReporterId(Long reporterId) {
        this.reporterId = reporterId;
    }
    
    public String getReporterName() {
        return reporterName;
    }
    
    public void setReporterName(String reporterName) {
        this.reporterName = reporterName;
    }
    
    public String getReporterEmail() {
        return reporterEmail;
    }
    
    public void setReporterEmail(String reporterEmail) {
        this.reporterEmail = reporterEmail;
    }
    
    public Long getReportedUserId() {
        return reportedUserId;
    }
    
    public void setReportedUserId(Long reportedUserId) {
        this.reportedUserId = reportedUserId;
    }
    
    public String getReportedUserName() {
        return reportedUserName;
    }
    
    public void setReportedUserName(String reportedUserName) {
        this.reportedUserName = reportedUserName;
    }
    
    public String getReportedUserEmail() {
        return reportedUserEmail;
    }
    
    public void setReportedUserEmail(String reportedUserEmail) {
        this.reportedUserEmail = reportedUserEmail;
    }
    
    public String getReason() {
        return reason;
    }
    
    public void setReason(String reason) {
        this.reason = reason;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getResolvedAt() {
        return resolvedAt;
    }
    
    public void setResolvedAt(LocalDateTime resolvedAt) {
        this.resolvedAt = resolvedAt;
    }
    
    public String getResolvedByName() {
        return resolvedByName;
    }
    
    public void setResolvedByName(String resolvedByName) {
        this.resolvedByName = resolvedByName;
    }
}

