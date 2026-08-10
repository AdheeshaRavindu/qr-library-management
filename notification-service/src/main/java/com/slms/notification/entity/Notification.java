package com.slms.notification.entity;

import com.slms.common.enums.NotificationStatus;
import com.slms.common.enums.NotificationType;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "notifications")
@Getter
@Setter
public class Notification {

    @Id
    private Long id;

    private Long userId;

    private NotificationType type;

    private String message;

    private NotificationStatus status = NotificationStatus.UNREAD;

    @CreatedDate
    private Instant createdAt;
}
