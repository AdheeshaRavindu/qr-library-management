package com.slms.common.event;

import java.time.Instant;

public record BookOverdueEvent(
        Long borrowId,
        Long copyId,
        Long userId,
        Instant dueDate,
        Instant detectedAt
) {
}
