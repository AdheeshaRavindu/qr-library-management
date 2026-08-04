package com.slms.user.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.common.dto.AuthResponse;
import com.slms.common.dto.DevLoginRequest;
import com.slms.common.dto.EmailPasswordLoginRequest;
import com.slms.common.dto.GoogleLoginRequest;
import com.slms.user.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/auth")
@Tag(name = "Auth", description = "Registration and login; issues application JWTs")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @Operation(summary = "Register student", description = "Multipart registration with payment slip. Account stays PENDING until librarian approval.")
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

    @Operation(summary = "Email/password login", description = "Returns JWT for approved students (and any password-based accounts).")
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody EmailPasswordLoginRequest request) {
        AuthResponse response = authService.loginWithPassword(request.email(), request.password());
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @Operation(summary = "Google OAuth login", description = "Verifies Google ID token and issues JWT. Librarian email mapping applies on first login.")
    @PostMapping("/google")
    public ResponseEntity<ApiResponse<AuthResponse>> loginWithGoogle(
            @Valid @RequestBody GoogleLoginRequest request) {
        AuthResponse response = authService.loginWithGoogle(request.idToken());
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @Operation(summary = "Dev / demo login", description = "Issues JWT for seeded demo emails when DEV_LOGIN_ENABLED=true.")
    @PostMapping("/dev-login")
    public ResponseEntity<ApiResponse<AuthResponse>> loginWithDev(
            @Valid @RequestBody DevLoginRequest request) {
        AuthResponse response = authService.loginWithDevEmail(request.email());
        return ResponseEntity.ok(ApiResponse.ok("Dev login successful", response));
    }
}
