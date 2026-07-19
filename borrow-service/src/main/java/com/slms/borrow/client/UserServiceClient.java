package com.slms.borrow.client;

import com.slms.common.dto.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Component
public class UserServiceClient {

    private final WebClient webClient;

    public UserServiceClient(@Value("${slms.services.user-service-url}") String baseUrl) {
        this.webClient = WebClient.builder().baseUrl(baseUrl).build();
    }

    public UserInfo getUser(Long userId) {
        ApiResponse<UserInfo> response = webClient.get()
                .uri("/internal/users/{userId}", userId)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<ApiResponse<UserInfo>>() {})
                .block();
        if (response == null || !response.success() || response.data() == null) {
            throw new IllegalStateException("User not found: " + userId);
        }
        return response.data();
    }

    public record UserInfo(
            Long id,
            String fullName,
            String email,
            String role
    ) {
    }
}
