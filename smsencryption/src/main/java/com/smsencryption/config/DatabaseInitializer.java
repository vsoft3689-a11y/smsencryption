package com.smsencryption.config;

import jakarta.annotation.PostConstruct;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(1) // Run first
public class DatabaseInitializer {
    
    @PostConstruct
    public void init() {
        // Hibernate will automatically create tables based on ddl-auto setting
        // With ddl-auto=update, tables will be created if they don't exist
        System.out.println("Database initialization: Hibernate will create/update tables automatically");
    }
}

