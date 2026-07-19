package com.slms.user.dto;

import com.slms.common.enums.ApprovalStatus;
import jakarta.validation.constraints.NotNull;

public record ApprovalUpdateRequest(
        @NotNull ApprovalStatus status
) {
}
