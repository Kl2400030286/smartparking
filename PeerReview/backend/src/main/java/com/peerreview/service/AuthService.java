package com.peerreview.service;

import com.peerreview.dto.AuthResponse;
import com.peerreview.dto.LoginRequest;
import com.peerreview.entity.User;
import com.peerreview.repository.UserRepository;
import com.peerreview.security.CustomUserDetailsService;
import com.peerreview.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public AuthResponse login(LoginRequest request) throws Exception {
        Optional<User> userOpt = userRepository.findByEmail(request.getIdentifier());
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByUsername(request.getIdentifier());
        }

        if (userOpt.isEmpty()) {
            throw new Exception("Invalid credentials");
        }

        User user = userOpt.get();

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getEmail(), request.getPassword())
        );

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String jwt = jwtUtil.generateToken(userDetails);

        return new AuthResponse(user, null, jwt);
    }

    public AuthResponse signup(User user) throws Exception {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new Exception("Email already exists");
        }
        if (user.getUsername() != null && !user.getUsername().isEmpty() && userRepository.existsByUsername(user.getUsername())) {
            throw new Exception("Username already exists");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User savedUser = userRepository.save(user);

        UserDetails userDetails = userDetailsService.loadUserByUsername(savedUser.getEmail());
        String jwt = jwtUtil.generateToken(userDetails);

        return new AuthResponse(savedUser, null, jwt);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User updateUser(String id, User userDetails) throws Exception {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isEmpty()) {
            throw new Exception("User not found");
        }
        
        User user = userOpt.get();
        user.setFullName(userDetails.getFullName());
        user.setEmail(userDetails.getEmail());
        user.setUsername(userDetails.getUsername());
        user.setSubjectIds(userDetails.getSubjectIds());
        if (userDetails.getSection() != null) user.setSection(userDetails.getSection());
        if (userDetails.getEmployeeNumber() != null) user.setEmployeeNumber(userDetails.getEmployeeNumber());
        if (userDetails.getRegisterNumber() != null) user.setRegisterNumber(userDetails.getRegisterNumber());
        
        return userRepository.save(user);
    }
}
