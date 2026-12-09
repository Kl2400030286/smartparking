package com.peerreview.controller;

import com.peerreview.dto.AuthResponse;
import com.peerreview.dto.LoginRequest;
import com.peerreview.entity.User;
import com.peerreview.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        try {
            return ResponseEntity.ok(authService.login(request));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(new AuthResponse(null, e.getMessage()));
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody User user) {
        try {
            return ResponseEntity.ok(authService.signup(user));
        } catch (Exception e) {
            return ResponseEntity.status(400).body(new AuthResponse(null, e.getMessage()));
        } catch (Throwable t) {
            return ResponseEntity.status(500).body(new AuthResponse(null, "Backend Error: " + t.getMessage()));
        }
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        try {
            return ResponseEntity.ok(authService.getAllUsers());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Database Error: " + e.getMessage());
        }
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable String id, @RequestBody User userDetails) {
        try {
            return ResponseEntity.ok(authService.updateUser(id, userDetails));
        } catch (Exception e) {
            if (e.getMessage().equals("User not found")) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.status(500).body("Update Error: " + e.getMessage());
        }
    }
}
