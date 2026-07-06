package com.voyaiger.controller;

import com.voyaiger.dto.ApiResponse;
import com.voyaiger.dto.JwtResponse;
import com.voyaiger.dto.LoginRequest;
import com.voyaiger.dto.SignupRequest;
import com.voyaiger.model.User;
import com.voyaiger.repository.UserRepository;
import com.voyaiger.security.jwt.JwtUtils;
import com.voyaiger.security.services.UserDetailsImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        List<String> roles = userDetails.getAuthorities().stream()
                .map(item -> item.getAuthority())
                .collect(Collectors.toList());

        // Get full user details
        User user = userRepository.findById(userDetails.getId()).orElse(null);

        // Determine user role from the roles list
        String role = roles.contains("ROLE_ADMIN") ? "admin" : "user";

        // Return a flat structure the frontend can easily consume
        // NOTE: Must use HashMap (not Map.of) because Map.of throws NPE on null values
        Map<String, Object> userMap = new HashMap<>();
        userMap.put("id", userDetails.getId());
        userMap.put("name", userDetails.getName());
        userMap.put("email", userDetails.getEmail());
        userMap.put("phone", user != null ? user.getPhone() : null);
        userMap.put("bio", user != null ? user.getBio() : null);
        userMap.put("avatar", user != null ? user.getAvatar() : null);
        userMap.put("role", role);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Login successful");
        response.put("token", jwt);
        response.put("user", userMap);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        if (userRepository.findByEmail(signUpRequest.getEmail()).isPresent()) {
            return ResponseEntity
                    .badRequest()
                    .body(new ApiResponse("Error: Email is already in use!", null));
        }

        User user = new User();
        user.setName(signUpRequest.getName());
        user.setEmail(signUpRequest.getEmail());
        user.setPassword(encoder.encode(signUpRequest.getPassword()));
        user.setRole("user");

        userRepository.save(user);

        return ResponseEntity.ok(new ApiResponse("User registered successfully!", null));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal().equals("anonymousUser")) {
            return ResponseEntity.status(401).body(new ApiResponse("Not authenticated", null));
        }

        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        User user = userRepository.findById(userDetails.getId()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(new ApiResponse("User not found", null));
        }

        Map<String, Object> meMap = new HashMap<>();
        meMap.put("id", user.getId());
        meMap.put("name", user.getName());
        meMap.put("email", user.getEmail());
        meMap.put("phone", user.getPhone());
        meMap.put("bio", user.getBio());
        meMap.put("avatar", user.getAvatar());
        meMap.put("role", user.getRole());
        return ResponseEntity.ok(meMap);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> updates) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal().equals("anonymousUser")) {
            return ResponseEntity.status(401).body(new ApiResponse("Not authenticated", null));
        }

        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        User user = userRepository.findById(userDetails.getId()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(new ApiResponse("User not found", null));
        }

        if (updates.containsKey("name")) {
            user.setName(updates.get("name"));
        }
        if (updates.containsKey("phone")) {
            user.setPhone(updates.get("phone"));
        }
        if (updates.containsKey("bio")) {
            user.setBio(updates.get("bio"));
        }
        if (updates.containsKey("avatar")) {
            user.setAvatar(updates.get("avatar"));
        }

        userRepository.save(user);
        return ResponseEntity.ok(new ApiResponse("Profile updated successfully", Map.of(
                "data", Map.of(
                        "id", user.getId(),
                        "name", user.getName(),
                        "email", user.getEmail(),
                        "phone", user.getPhone(),
                        "bio", user.getBio(),
                        "avatar", user.getAvatar(),
                        "role", user.getRole()))));
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> passwordData) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal().equals("anonymousUser")) {
            return ResponseEntity.status(401).body(new ApiResponse("Not authenticated", null));
        }

        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        User user = userRepository.findById(userDetails.getId()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(new ApiResponse("User not found", null));
        }

        String oldPassword = passwordData.get("oldPassword");
        String newPassword = passwordData.get("newPassword");

        if (oldPassword == null || newPassword == null) {
            return ResponseEntity.badRequest().body(new ApiResponse("Old and new passwords are required", null));
        }

        if (!encoder.matches(oldPassword, user.getPassword())) {
            return ResponseEntity.badRequest().body(new ApiResponse("Old password is incorrect", null));
        }

        if (newPassword.length() < 6) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse("New password must be at least 6 characters", null));
        }

        user.setPassword(encoder.encode(newPassword));
        userRepository.save(user);

        return ResponseEntity.ok(new ApiResponse("Password changed successfully", null));
    }
}
