package com.slms.borrow.dto;

import com.slms.common.enums.BorrowStatus;

import java.time.Instant;

public record BorrowResponse(
        Long id,
        Long copyId,
        Long titleId,
        Long userId,
        BorrowStatus status,
        Instant borrowedAt,
        Instant dueDate,
        Instant returnedAt
) {
}
