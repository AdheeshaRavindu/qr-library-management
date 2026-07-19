package com.slms.user.dto;

import com.slms.common.enums.UserRole;

import java.time.Instant;

public record UserResponse(
        Long id,
        String googleId,
        String fullName,
        String email,
        String phone,
        UserRole role,
        Instant createdAt
) {
}
