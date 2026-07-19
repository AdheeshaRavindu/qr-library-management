package com.slms.user.dto;

import java.time.Instant;

public record ShelfResponse(
        Long id,
        String code,
        Integer floor,
        String section,
        Integer capacity,
        String description,
        Instant createdAt
) {
}
