package com.slms.user.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.slms.common.dto.AuthResponse;
import com.slms.common.enums.ApprovalStatus;
import com.slms.common.enums.UserRole;
import com.slms.common.exception.BusinessException;
import com.slms.common.security.JwtService;
import com.slms.user.entity.User;
import com.slms.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.Collections;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final PaymentSlipStorage paymentSlipStorage;
    private final GoogleIdTokenVerifier verifier;
    private final String librarianEmail;
    private final boolean devLoginEnabled;

    public AuthService(
            UserRepository userRepository,
            JwtService jwtService,
            PasswordEncoder passwordEncoder,
            PaymentSlipStorage paymentSlipStorage,
            @Value("${slms.google.client-id}") String googleClientId,
            @Value("${slms.librarian-email}") String librarianEmail,
            @Value("${slms.dev-login-enabled:true}") boolean devLoginEnabled) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.paymentSlipStorage = paymentSlipStorage;
        this.librarianEmail = librarianEmail.toLowerCase();
        this.devLoginEnabled = devLoginEnabled;
        this.verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), GsonFactory.getDefaultInstance())
                .setAudience(Collections.singletonList(googleClientId))
                .build();
    }

    @Transactional
    public void registerStudent(
            String email,
            String password,
            String fullName,
            Integer age,
            String school,
            MultipartFile paymentSlip) {
        String normalized = email == null ? "" : email.toLowerCase().trim();
        if (normalized.isBlank()) {
            throw new BusinessException("Email is required");
        }
        if (password == null || password.length() < 8) {
            throw new BusinessException("Password must be at least 8 characters");
        }
        if (fullName == null || fullName.isBlank()) {
            throw new BusinessException("Full name is required");
        }
        if (age == null || age < 10 || age > 120) {
            throw new BusinessException("Age must be between 10 and 120");
        }
        if (school == null || school.isBlank()) {
            throw new BusinessException("School / university is required");
        }
        if (userRepository.findByEmail(normalized).isPresent()) {
            throw new BusinessException("Email already registered");
        }

        String slipPath = paymentSlipStorage.store(paymentSlip);

        User user = new User();
        user.setEmail(normalized);
        user.setFullName(fullName.trim());
        user.setAge(age);
        user.setSchool(school.trim());
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setPaymentSlipPath(slipPath);
        user.setRole(UserRole.STUDENT);
        user.setApprovalStatus(ApprovalStatus.PENDING);
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse loginWithPassword(String email, String password) {
        String normalized = email == null ? "" : email.toLowerCase().trim();
        User user = userRepository.findByEmail(normalized)
                .orElseThrow(() -> new BusinessException("Invalid email or password"));

        if (user.getPasswordHash() == null
                || password == null
                || !passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new BusinessException("Invalid email or password");
        }

        assertApproved(user);
        return issueToken(user);
    }

    @Transactional
    public AuthResponse loginWithDevEmail(String email) {
        if (!devLoginEnabled) {
            throw new BusinessException("Dev login is disabled");
        }

        String normalized = email.toLowerCase().trim();
        User user = userRepository.findByEmail(normalized)
                .orElseThrow(() -> new BusinessException("Unknown test user: " + normalized));

        assertApproved(user);
        return issueToken(user);
    }

    @Transactional
    public AuthResponse loginWithGoogle(String idToken) {
        GoogleIdToken googleToken = verifyGoogleToken(idToken);
        GoogleIdToken.Payload payload = googleToken.getPayload();

        String googleId = payload.getSubject();
        String email = payload.getEmail().toLowerCase();
        String fullName = (String) payload.get("name");

        if (!email.equals(librarianEmail)) {
            throw new BusinessException(
                    "Google sign-in is for librarians only. Students must register with email and password.");
        }

        User user = userRepository.findByGoogleId(googleId)
                .orElseGet(() -> userRepository.findByEmail(email).orElse(null));

        if (user == null) {
            user = new User();
            user.setGoogleId(googleId);
            user.setEmail(email);
            user.setFullName(fullName != null ? fullName : email);
            user.setRole(UserRole.LIBRARIAN);
            user.setApprovalStatus(ApprovalStatus.APPROVED);
        } else {
            user.setGoogleId(googleId);
            user.setFullName(fullName != null ? fullName : user.getFullName());
            user.setRole(UserRole.LIBRARIAN);
            user.setApprovalStatus(ApprovalStatus.APPROVED);
        }

        userRepository.save(user);
        return issueToken(user);
    }

    private void assertApproved(User user) {
        if (user.getApprovalStatus() == ApprovalStatus.PENDING) {
            throw new BusinessException("Your account is awaiting librarian approval");
        }
        if (user.getApprovalStatus() == ApprovalStatus.REJECTED) {
            throw new BusinessException("Your registration was rejected. Contact the library desk.");
        }
    }

    private AuthResponse issueToken(User user) {
        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return AuthResponse.of(token, user.getId(), user.getEmail(), user.getFullName(), user.getRole());
    }

    private GoogleIdToken verifyGoogleToken(String idToken) {
        try {
            GoogleIdToken token = verifier.verify(idToken);
            if (token == null) {
                throw new BusinessException("Invalid Google ID token");
            }
            if (!Boolean.TRUE.equals(token.getPayload().getEmailVerified())) {
                throw new BusinessException("Google email is not verified");
            }
            return token;
        } catch (BusinessException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BusinessException("Failed to verify Google ID token");
        }
    }
}
