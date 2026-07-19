package com.slms.user.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.common.dto.AuthResponse;
import com.slms.common.dto.DevLoginRequest;
import com.slms.common.dto.EmailPasswordLoginRequest;
import com.slms.common.dto.GoogleLoginRequest;
import com.slms.user.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping(value = "/register", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Void>> register(
            @RequestParam String email,
            @RequestParam String password,
            @RequestParam String fullName,
            @RequestParam Integer age,
            @RequestParam String school,
            @RequestParam("paymentSlip") MultipartFile paymentSlip) {
        authService.registerStudent(email, password, fullName, age, school, paymentSlip);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Registration submitted. Await librarian approval before signing in."));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody EmailPasswordLoginRequest request) {
        AuthResponse response = authService.loginWithPassword(request.email(), request.password());
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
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
