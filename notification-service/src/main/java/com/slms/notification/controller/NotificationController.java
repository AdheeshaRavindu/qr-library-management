package com.slms.notification.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.notification.dto.NotificationResponse;
import com.slms.notification.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> getByUserId(@RequestParam Long userId) {
        return ResponseEntity.ok(ApiResponse.ok(notificationService.getByUserId(userId)));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<ApiResponse<NotificationResponse>> markAsRead(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Notification marked as read", notificationService.markAsRead(id)));
    }
}
