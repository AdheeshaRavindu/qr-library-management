package com.slms.borrow.dto;

import com.slms.common.enums.ReservationStatus;

import java.time.Instant;

public record ReservationResponse(
        Long id,
        Long titleId,
        Long userId,
        ReservationStatus status,
        Integer queuePosition,
        Instant createdAt
) {
}
