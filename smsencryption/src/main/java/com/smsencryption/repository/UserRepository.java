package com.smsencryption.repository;

import com.smsencryption.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByEmail(String email);
    
    Optional<User> findByPhone(String phone);
    
    Optional<User> findByPhoneAndRole(String phone, User.Role role);
    
    boolean existsByEmail(String email);
    
    boolean existsByPhone(String phone);
    
    long countByIsActiveTrue();
    
    @Query("SELECT COUNT(u) FROM User u WHERE u.role != :role")
    long countByRoleNot(@Param("role") User.Role role);
    
    @Query("SELECT COUNT(u) FROM User u WHERE u.isActive = true AND u.role != :role")
    long countByIsActiveTrueAndRoleNot(@Param("role") User.Role role);
}
