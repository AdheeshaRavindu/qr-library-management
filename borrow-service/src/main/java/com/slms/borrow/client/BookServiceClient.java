package com.slms.borrow.client;

import com.slms.common.dto.ApiResponse;
import com.slms.common.enums.BookCopyStatus;
import com.slms.common.security.SecurityConstants;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Component
public class BookServiceClient {

    private final WebClient webClient;

    public BookServiceClient(
            @Value("${slms.services.book-service-url}") String baseUrl,
            @Value("${slms.api-key}") String apiKey) {
        this.webClient = WebClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader(SecurityConstants.API_KEY_HEADER, apiKey)
                .build();
    }

    public CopyInfo getCopy(Long copyId) {
        ApiResponse<CopyInfo> response = webClient.get()
                .uri("/internal/copies/{copyId}", copyId)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<ApiResponse<CopyInfo>>() {})
                .block();
        if (response == null || !response.success() || response.data() == null) {
            throw new IllegalStateException("Copy not found: " + copyId);
        }
        return response.data();
    }

    public CopyInfo updateCopyStatus(Long copyId, BookCopyStatus status) {
        ApiResponse<CopyInfo> response = webClient.patch()
                .uri("/internal/copies/{copyId}/status", copyId)
                .bodyValue(new StatusUpdate(status))
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<ApiResponse<CopyInfo>>() {})
                .block();
        if (response == null || !response.success() || response.data() == null) {
            throw new IllegalStateException("Failed to update copy status: " + copyId);
        }
        return response.data();
    }

    public record CopyInfo(
            Long id,
            String copyCode,
            String qrToken,
            Long titleId,
            String title,
            String author,
            String isbn,
            Long shelfId,
            BookCopyStatus status
    ) {
    }

    private record StatusUpdate(BookCopyStatus status) {
    }
}
