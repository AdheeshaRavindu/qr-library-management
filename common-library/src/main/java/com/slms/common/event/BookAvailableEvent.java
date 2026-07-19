package com.slms.common.event;

import java.time.Instant;

public record BookAvailableEvent(
        Long copyId,
        Long titleId,
        Long reservationId,
        Long userId,
        Instant availableAt
) {
}
