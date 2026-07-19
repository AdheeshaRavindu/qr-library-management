package com.slms.user.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.slms.common.dto.AuthResponse;
import com.slms.common.enums.UserRole;
import com.slms.common.exception.BusinessException;
import com.slms.common.security.JwtService;
import com.slms.user.entity.User;
import com.slms.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final GoogleIdTokenVerifier verifier;
    private final String librarianEmail;
    private final boolean devLoginEnabled;

    public AuthService(
            UserRepository userRepository,
            JwtService jwtService,
            @Value("${slms.google.client-id}") String googleClientId,
            @Value("${slms.librarian-email}") String librarianEmail,
            @Value("${slms.dev-login-enabled:true}") boolean devLoginEnabled) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.librarianEmail = librarianEmail.toLowerCase();
        this.devLoginEnabled = devLoginEnabled;
        this.verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), GsonFactory.getDefaultInstance())
                .setAudience(Collections.singletonList(googleClientId))
                .build();
    }

    @Transactional
    public AuthResponse loginWithDevEmail(String email) {
        if (!devLoginEnabled) {
            throw new BusinessException("Dev login is disabled");
        }

        String normalized = email.toLowerCase().trim();
        User user = userRepository.findByEmail(normalized)
                .orElseThrow(() -> new BusinessException("Unknown test user: " + normalized));

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return AuthResponse.of(token, user.getId(), user.getEmail(), user.getFullName(), user.getRole());
    }

    @Transactional
    public AuthResponse loginWithGoogle(String idToken) {
        GoogleIdToken googleToken = verifyGoogleToken(idToken);
        GoogleIdToken.Payload payload = googleToken.getPayload();

        String googleId = payload.getSubject();
        String email = payload.getEmail().toLowerCase();
        String fullName = (String) payload.get("name");

        User user = userRepository.findByGoogleId(googleId)
                .orElseGet(() -> userRepository.findByEmail(email).orElse(null));

        if (user == null) {
            user = new User();
            user.setGoogleId(googleId);
            user.setEmail(email);
            user.setFullName(fullName != null ? fullName : email);
            user.setRole(resolveRole(email));
        } else {
            user.setGoogleId(googleId);
            user.setFullName(fullName != null ? fullName : user.getFullName());
            if (user.getRole() == UserRole.STUDENT && email.equals(librarianEmail)) {
                user.setRole(UserRole.LIBRARIAN);
            }
        }

        userRepository.save(user);

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return AuthResponse.of(token, user.getId(), user.getEmail(), user.getFullName(), user.getRole());
    }

    private UserRole resolveRole(String email) {
        return email.equals(librarianEmail) ? UserRole.LIBRARIAN : UserRole.STUDENT;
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
