package com.slms.notification.messaging;

import com.slms.common.enums.NotificationType;
import com.slms.common.event.*;
import com.slms.common.messaging.RabbitMqConstants;
import com.slms.notification.service.NotificationService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class NotificationListener {

    private final NotificationService notificationService;

    public NotificationListener(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @RabbitListener(queues = RabbitMqConstants.NOTIFICATION_QUEUE)
    public void handleMessage(Object payload) {
        switch (payload) {
            case BookBorrowedEvent event -> notificationService.create(
                    event.userId(),
                    NotificationType.BOOK_BORROWED,
                    "You borrowed copy " + event.copyId() + ". Due date: " + event.dueDate()
            );
            case BookReturnedEvent event -> notificationService.create(
                    event.userId(),
                    NotificationType.BOOK_RETURNED,
                    "You returned copy " + event.copyId() + "."
            );
            case BookAvailableEvent event -> notificationService.create(
                    event.userId(),
                    NotificationType.BOOK_AVAILABLE,
                    "Reserved book (title " + event.titleId() + ") is now available as copy " + event.copyId() + "."
            );
            case ReservationCreatedEvent event -> notificationService.create(
                    event.userId(),
                    NotificationType.RESERVATION_CREATED,
                    "Your reservation for title " + event.titleId() + " was created."
            );
            case BookOverdueEvent event -> notificationService.create(
                    event.userId(),
                    NotificationType.BOOK_OVERDUE,
                    "Borrow record " + event.borrowId() + " is overdue. Due date was " + event.dueDate() + "."
            );
            default -> {
            }
        }
    }
}
