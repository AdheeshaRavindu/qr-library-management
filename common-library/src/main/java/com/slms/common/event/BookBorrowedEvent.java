package com.slms.common.event;

import java.time.Instant;

public record BookBorrowedEvent(
        Long borrowId,
        Long copyId,
        Long titleId,
        Long userId,
        Instant borrowedAt,
        Instant dueDate
) {
}
