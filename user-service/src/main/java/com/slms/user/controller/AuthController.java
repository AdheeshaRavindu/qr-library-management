package com.slms.user.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.common.dto.AuthResponse;
import com.slms.common.dto.DevLoginRequest;
import com.slms.common.dto.GoogleLoginRequest;
import com.slms.user.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/google")
    public ResponseEntity<ApiResponse<AuthResponse>> loginWithGoogle(
            @Valid @RequestBody GoogleLoginRequest request) {
        AuthResponse response = authService.loginWithGoogle(request.idToken());
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @PostMapping("/dev-login")
    public ResponseEntity<ApiResponse<AuthResponse>> loginWithDev(
            @Valid @RequestBody DevLoginRequest request) {
        AuthResponse response = authService.loginWithDevEmail(request.email());
        return ResponseEntity.ok(ApiResponse.ok("Dev login successful", response));
    }
}
