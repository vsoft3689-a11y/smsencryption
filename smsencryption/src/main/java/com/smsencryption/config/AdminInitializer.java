package com.smsencryption.config;

import com.smsencryption.entity.User;
import com.smsencryption.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Order(100) // Run after database initialization
public class AdminInitializer {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @PostConstruct
    @Transactional
    public void init() {
        try {
            // Wait a bit for Hibernate to create tables
            Thread.sleep(1000);
            
            // Check if admin user already exists (check both "admin" and "admin@admin.local")
            boolean adminExists = false;
            try {
                adminExists = userRepository.findByEmail("admin@admin.local").isPresent() || 
                             userRepository.findByEmail("admin").isPresent();
            } catch (Exception e) {
                // Table might not exist yet, that's OK
                System.out.println("Table not ready yet, will retry: " + e.getMessage());
                return;
            }
            
            if (!adminExists) {
                User admin = new User();
                admin.setFirstName("Admin");
                admin.setLastName("User");
                admin.setEmail("admin@admin.local"); // Use valid email format
                admin.setPhone("+10000000000");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole(User.Role.ADMIN);
                admin.setIsActive(true);
                
                userRepository.save(admin);
                System.out.println("Default admin user created: admin@admin.local / admin123");
                System.out.println("You can login with email: admin@admin.local or username: admin");
            } else {
                System.out.println("Admin user already exists");
            }
        } catch (Exception e) {
            System.err.println("Error creating admin user: " + e.getMessage());
            e.printStackTrace();
            // Don't fail startup if admin creation fails
        }
    }
}

