package com.smsencryption.controller;

import com.smsencryption.dto.AuthResponse;
import com.smsencryption.dto.LoginRequest;
import com.smsencryption.dto.RegisterRequest;
import com.smsencryption.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    
    @Autowired
    private UserService userService;
    
    @PostMapping(value = "/register", consumes = "application/json", produces = "application/json")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            // Manual validation
            if (request == null) {
                return ResponseEntity.badRequest().body("Invalid request format");
            }
            
            System.out.println("=== REGISTRATION REQUEST ===");
            System.out.println("FirstName: " + request.getFirstName());
            System.out.println("LastName: " + request.getLastName());
            System.out.println("Email: " + request.getEmail());
            System.out.println("Phone: " + request.getPhone());
            System.out.println("AccountType: " + request.getAccountType());
            
            if (request.getFirstName() == null || request.getFirstName().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("First name is required");
            }
            if (request.getLastName() == null || request.getLastName().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Last name is required");
            }
            if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Email is required");
            }
            if (request.getPhone() == null || request.getPhone().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Phone is required");
            }
            if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Password is required");
            }
            
            // Validate email format
            String email = request.getEmail().trim();
            if (!email.contains("@") || !email.contains(".")) {
                return ResponseEntity.badRequest().body("Please enter a valid email address");
            }
            
            AuthResponse response = userService.register(request);
            System.out.println("Registration successful for: " + request.getEmail());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            System.out.println("Registration failed: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            System.out.println("Registration error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    @PostMapping(value = "/login", consumes = "application/json", produces = "application/json")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            // Check if request is null
            if (request == null) {
                System.out.println("ERROR: LoginRequest is null!");
                return ResponseEntity.badRequest().body("Invalid request format");
            }
            
            // Log the request for debugging
            String emailValue = request.getEmail() != null ? request.getEmail() : "null";
            String passwordValue = request.getPassword() != null ? "***" : "null";
            System.out.println("=== LOGIN REQUEST ===");
            System.out.println("Email/Username: '" + emailValue + "'");
            System.out.println("Password: " + passwordValue);
            System.out.println("Email length: " + (request.getEmail() != null ? request.getEmail().length() : 0));
            System.out.println("Password length: " + (request.getPassword() != null ? request.getPassword().length() : 0));
            
            // Manual validation
            if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
                System.out.println("Validation failed: Email/Username is empty or null");
                return ResponseEntity.badRequest().body("Email/Username is required");
            }
            if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                System.out.println("Validation failed: Password is empty or null");
                return ResponseEntity.badRequest().body("Password is required");
            }
            
            System.out.println("Validation passed, calling userService.login()...");
            AuthResponse response = userService.login(request);
            System.out.println("Login successful for: " + request.getEmail());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            System.out.println("Login failed (RuntimeException): " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(401).body("Invalid credentials: " + e.getMessage());
        } catch (Exception e) {
            System.out.println("Login error (Exception): " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}
