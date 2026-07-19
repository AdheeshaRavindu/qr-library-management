package com.slms.borrow.dto;

import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public record BorrowRequest(
        @NotNull Long copyId,
        @NotNull Long userId
) {
}
