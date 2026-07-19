package com.slms.common.event;

import java.time.Instant;

public record ReservationCreatedEvent(
        Long reservationId,
        Long titleId,
        Long userId,
        Instant createdAt
) {
}
