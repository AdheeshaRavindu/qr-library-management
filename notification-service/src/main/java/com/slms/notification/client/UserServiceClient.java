package com.slms.notification.client;

import com.slms.common.dto.ApiResponse;
import com.slms.common.enums.UserRole;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

@Component
public class UserServiceClient {

    private final WebClient webClient;

    public UserServiceClient(@Value("${slms.user-service-url}") String userServiceUrl) {
        this.webClient = WebClient.builder().baseUrl(userServiceUrl).build();
    }

    public List<Long> librarianIds() {
        try {
            ApiResponse<UserPage> response = webClient.get()
                    .uri(uriBuilder -> uriBuilder.path("/api/users")
                            .queryParam("role", UserRole.LIBRARIAN)
                            .queryParam("size", 100)
                            .build())
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<UserPage>>() {})
                    .block();
            return response == null || response.data() == null
                    ? List.of()
                    : response.data().content().stream().map(UserSummary::id).toList();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private record UserPage(List<UserSummary> content) {}

    private record UserSummary(Long id) {}
}
