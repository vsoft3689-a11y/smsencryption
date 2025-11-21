package com.smsencryption.security;

import com.smsencryption.service.UserService;
import com.smsencryption.util.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private UserService userService;
    
    @SuppressWarnings({ "null", "null" })
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, 
                                    FilterChain filterChain) throws ServletException, IOException {
        
        try {
            // Skip JWT processing for static resources
            String path = request.getRequestURI();
            if (path == null) {
                path = "";
            }
            
            // Skip static resources and public endpoints
            if (path.startsWith("/assets/") || 
                path.startsWith("/h2-console/") || 
                path.startsWith("/api/auth/") ||
                path.endsWith(".css") || 
                path.endsWith(".js") || 
                path.endsWith(".html") ||
                path.endsWith(".ico") ||
                path.endsWith(".png") ||
                path.endsWith(".jpg") ||
                path.endsWith(".svg") ||
                path.endsWith(".woff") ||
                path.endsWith(".woff2") ||
                path.endsWith(".ttf") ||
                path.equals("/") ||
                path.equals("/favicon.ico")) {
                filterChain.doFilter(request, response);
                return;
            }
            
            // Only process JWT for API requests
            final String authorizationHeader = request.getHeader("Authorization");
            
            String username = null;
            String jwt = null;
            
            if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
                jwt = authorizationHeader.substring(7);
                try {
                    username = jwtUtil.extractUsername(jwt);
                } catch (Exception e) {
                    // Invalid token - continue without authentication
                    logger.debug("JWT token is invalid or expired for path: " + path);
                }
            }
            
            if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                try {
                    UserDetails userDetails = userService.loadUserByUsername(username);
                    
                    if (jwtUtil.validateToken(jwt, userDetails)) {
                        UsernamePasswordAuthenticationToken authToken = 
                            new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                        authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                        SecurityContextHolder.getContext().setAuthentication(authToken);
                    }
                } catch (Exception e) {
                    // User not found or other error - continue without authentication
                    logger.debug("Error loading user: " + e.getMessage());
                }
            }
            
            filterChain.doFilter(request, response);
        } catch (Exception e) {
            logger.error("Error in JWT filter for path: " + request.getRequestURI(), e);
            // Continue the filter chain even if there's an error
            filterChain.doFilter(request, response);
        }
    }
}
