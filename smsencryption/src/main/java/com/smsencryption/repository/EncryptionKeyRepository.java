package com.smsencryption.repository;

import com.smsencryption.entity.EncryptionKey;
import com.smsencryption.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EncryptionKeyRepository extends JpaRepository<EncryptionKey, Long> {
    
    List<EncryptionKey> findByUserAndIsActiveTrueOrderByCreatedAtDesc(User user);
    
    List<EncryptionKey> findByUserOrderByCreatedAtDesc(User user);
    
    Optional<EncryptionKey> findByUserAndIdAndIsActiveTrue(User user, Long id);
    
    // @Query("SELECT k FROM EncryptionKey k WHERE k.user = :user AND k.isActive = true ORDER BY k.lastUsedAt DESC NULLS LAST, k.createdAt DESC")
    @Query("SELECT k FROM EncryptionKey k WHERE k.user = :user AND k.isActive = true ORDER BY k.createdAt DESC")
    List<EncryptionKey> findActiveKeysByUserOrderByLastUsed(@Param("user") User user);
}
