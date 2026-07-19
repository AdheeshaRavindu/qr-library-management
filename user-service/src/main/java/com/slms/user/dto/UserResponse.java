package com.slms.user.dto;

import com.slms.common.enums.ApprovalStatus;
import com.slms.common.enums.UserRole;

import java.time.Instant;

public record UserResponse(
        Long id,
        String googleId,
        String fullName,
        String email,
        String phone,
        Integer age,
        String school,
        ApprovalStatus approvalStatus,
        boolean hasPaymentSlip,
        UserRole role,
        Instant createdAt
) {
}
