package com.smsencryption.repository;

import com.smsencryption.entity.Report;
import com.smsencryption.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    
    List<Report> findByReporterOrderByCreatedAtDesc(User reporter);
    
    List<Report> findByReportedUserOrderByCreatedAtDesc(User reportedUser);
    
    List<Report> findByStatusOrderByCreatedAtDesc(Report.Status status);
    
    @Query("SELECT r FROM Report r LEFT JOIN FETCH r.reporter LEFT JOIN FETCH r.reportedUser WHERE r.status = :status ORDER BY r.createdAt DESC")
    List<Report> findByStatusWithUsers(@Param("status") Report.Status status);
    
    @Query("SELECT r FROM Report r LEFT JOIN FETCH r.reporter LEFT JOIN FETCH r.reportedUser ORDER BY r.createdAt DESC")
    List<Report> findAllWithUsers();
    
    boolean existsByReporterAndReportedUserAndStatus(User reporter, User reportedUser, Report.Status status);
}

