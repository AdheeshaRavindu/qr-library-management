package com.slms.notification.dto;

import com.slms.common.enums.NotificationStatus;
import com.slms.common.enums.NotificationType;

import java.time.Instant;

public record NotificationResponse(
        Long id,
        Long userId,
        NotificationType type,
        String message,
        NotificationStatus status,
        Instant createdAt
) {
}
