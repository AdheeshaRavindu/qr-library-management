package com.slms.common.event;

import java.time.Instant;

public record BookReturnedEvent(
        Long borrowId,
        Long copyId,
        Long titleId,
        Long userId,
        Instant returnedAt
) {
}
