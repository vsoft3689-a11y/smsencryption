package com.smsencryption.repository;

import com.smsencryption.entity.SMS;
import com.smsencryption.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SMSRepository extends JpaRepository<SMS, Long> {
    
    List<SMS> findByUserOrderByCreatedAtDesc(User user);
    
    List<SMS> findByUserAndStatusOrderByCreatedAtDesc(User user, SMS.Status status);
    
    List<SMS> findByRecipientPhoneOrderByCreatedAtDesc(String recipientPhone);
    
    @Query("SELECT s FROM SMS s WHERE s.user = :user AND s.createdAt >= :startDate ORDER BY s.createdAt DESC")
    List<SMS> findByUserAndCreatedAtAfterOrderByCreatedAtDesc(@Param("user") User user, @Param("startDate") LocalDateTime startDate);
    
    @Query("SELECT COUNT(s) FROM SMS s WHERE s.user = :user AND s.status = :status")
    Long countByUserAndStatus(@Param("user") User user, @Param("status") SMS.Status status);
    
    @Query("SELECT COUNT(s) FROM SMS s WHERE s.user = :user AND s.createdAt >= :startDate")
    Long countByUserAndCreatedAtAfter(@Param("user") User user, @Param("startDate") LocalDateTime startDate);
    
    @Query("SELECT s FROM SMS s LEFT JOIN FETCH s.user WHERE s.recipientPhone = :recipientPhone ORDER BY s.createdAt DESC")
    List<SMS> findByRecipientPhoneWithSender(@Param("recipientPhone") String recipientPhone);
    
    @Query("SELECT s FROM SMS s LEFT JOIN FETCH s.user WHERE s.id = :id")
    SMS findByIdWithSender(@Param("id") Long id);
    
    @Query("SELECT COUNT(s) FROM SMS s WHERE s.user.id = :userId")
    Long countByUserId(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(s) FROM SMS s WHERE s.user.id = :userId AND s.createdAt >= :startDate")
    Long countByUserIdAndCreatedAtAfter(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate);
    
    @Query("SELECT COUNT(s) FROM SMS s WHERE s.user.id = :userId AND s.status = :status")
    Long countByUserIdAndStatus(@Param("userId") Long userId, @Param("status") SMS.Status status);
    
    @Query("SELECT s FROM SMS s WHERE s.user.id = :userId AND s.createdAt >= :startDate ORDER BY s.createdAt DESC")
    List<SMS> findByUserIdAndCreatedAtAfter(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate);
    
    @Query("SELECT s FROM SMS s WHERE s.user.id = :userId AND s.createdAt >= :startDate ORDER BY s.createdAt ASC")
    List<SMS> findByUserIdAndCreatedAtAfterOrderByCreatedAtAsc(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate);
}
