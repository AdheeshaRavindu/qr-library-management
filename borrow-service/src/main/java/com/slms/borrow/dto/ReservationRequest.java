package com.slms.borrow.dto;

import jakarta.validation.constraints.NotNull;

public record ReservationRequest(
        @NotNull Long titleId,
        @NotNull Long userId
) {
}
