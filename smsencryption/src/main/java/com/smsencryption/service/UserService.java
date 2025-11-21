package com.smsencryption.service;

import com.smsencryption.dto.AuthResponse;
import com.smsencryption.dto.KeyGenerationRequest;
import com.smsencryption.dto.LoginRequest;
import com.smsencryption.dto.RegisterRequest;
import com.smsencryption.entity.User;
import com.smsencryption.repository.UserRepository;
import com.smsencryption.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService implements UserDetailsService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    // Avoid AuthenticationManager to prevent bean cycles

    @Autowired
    private EncryptionService encryptionService;
    
    public AuthResponse register(RegisterRequest request) {
        // Check if user already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email is already taken!");
        }
        
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new RuntimeException("Phone number is already taken!");
        }
        
        // Create new user
        User user = new User(
            request.getFirstName(),
            request.getLastName(),
            request.getEmail(),
            request.getPhone(),
            passwordEncoder.encode(request.getPassword())
        );
        
        // Set role based on accountType (default to SENDER if not specified)
        String accountType = request.getAccountType();
        if (accountType != null && accountType.equalsIgnoreCase("RECEIVER")) {
            user.setRole(User.Role.RECEIVER);
        } else {
            user.setRole(User.Role.SENDER);
        }
        
        user = userRepository.save(user);
        
        // Only generate default key for SENDER accounts
        if (user.getRole() == User.Role.SENDER) {
            try {
                encryptionService.generateKey(user, new KeyGenerationRequest("Default Key"));
            } catch (Exception ignored) {
                // Non-fatal; frontend can generate later if needed
            }
        }
        
        // Generate JWT token
        String token = jwtUtil.generateToken(user);

        return new AuthResponse(
            token,
            user.getId(),
            user.getFirstName(),
            user.getLastName(),
            user.getEmail(),
            user.getPhone(),
            user.getRole().name()
        );
    }
    
    public AuthResponse login(LoginRequest request) {
        // Handle admin login - accept both "admin" and "admin@admin.local"
        String emailOrUsername = request.getEmail();
        User user = null;
        
        // First try to find by email/username as-is
        user = userRepository.findByEmail(emailOrUsername).orElse(null);
        
        // If not found and it's "admin", try "admin@admin.local"
        if (user == null && "admin".equals(emailOrUsername)) {
            user = userRepository.findByEmail("admin@admin.local").orElse(null);
        }
        
        // If still not found, throw exception
        if (user == null) {
            throw new UsernameNotFoundException("User not found with email: " + request.getEmail());
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        Authentication auth = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(auth);

        String token = jwtUtil.generateToken(user);

        return new AuthResponse(
            token,
            user.getId(),
            user.getFirstName(),
            user.getLastName(),
            user.getEmail(),
            user.getPhone(),
            user.getRole().name()
        );
    }
    
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof User) {
            return (User) authentication.getPrincipal();
        }
        return null;
    }
    
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }
    
    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }
    
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + username));
        return user;
    }
}
