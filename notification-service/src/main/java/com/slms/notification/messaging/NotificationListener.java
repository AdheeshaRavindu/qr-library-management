package com.slms.notification.messaging;

import com.slms.common.enums.NotificationType;
import com.slms.common.event.BookAvailableEvent;
import com.slms.common.event.BookBorrowedEvent;
import com.slms.common.event.BookOverdueEvent;
import com.slms.common.event.BookReturnedEvent;
import com.slms.common.event.ReservationCreatedEvent;
import com.slms.common.messaging.RabbitMqConstants;
import com.slms.notification.client.UserServiceClient;
import com.slms.notification.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitHandler;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
@RabbitListener(queues = RabbitMqConstants.NOTIFICATION_QUEUE)
public class NotificationListener {

    private static final Logger log = LoggerFactory.getLogger(NotificationListener.class);

    private final NotificationService notificationService;
    private final UserServiceClient userServiceClient;

    public NotificationListener(NotificationService notificationService, UserServiceClient userServiceClient) {
        this.notificationService = notificationService;
        this.userServiceClient = userServiceClient;
    }

    @RabbitHandler
    public void onBorrowed(BookBorrowedEvent event) {
        log.info("Handling BookBorrowedEvent for user {}", event.userId());
        notificationService.create(
                event.userId(),
                NotificationType.BOOK_BORROWED,
                "You borrowed copy " + event.copyId() + ". Due date: " + event.dueDate()
        );
        notifyLibrarians(NotificationType.BOOK_BORROWED,
                "Copy " + event.copyId() + " was borrowed by user " + event.userId() + ".");
    }

    @RabbitHandler
    public void onReturned(BookReturnedEvent event) {
        log.info("Handling BookReturnedEvent for user {}", event.userId());
        notificationService.create(
                event.userId(),
                NotificationType.BOOK_RETURNED,
                "You returned copy " + event.copyId() + "."
        );
        notifyLibrarians(NotificationType.BOOK_RETURNED,
                "Copy " + event.copyId() + " was returned by user " + event.userId() + ".");
    }

    @RabbitHandler
    public void onAvailable(BookAvailableEvent event) {
        log.info("Handling BookAvailableEvent for user {}", event.userId());
        notificationService.create(
                event.userId(),
                NotificationType.BOOK_AVAILABLE,
                "Reserved book (title " + event.titleId() + ") is now available as copy " + event.copyId() + "."
        );
    }

    @RabbitHandler
    public void onReservationCreated(ReservationCreatedEvent event) {
        log.info("Handling ReservationCreatedEvent for user {}", event.userId());
        notificationService.create(
                event.userId(),
                NotificationType.RESERVATION_CREATED,
                "Your reservation for title " + event.titleId() + " was created."
        );
        notifyLibrarians(NotificationType.RESERVATION_CREATED,
                "New reservation for title " + event.titleId() + " from user " + event.userId() + ".");
    }

    @RabbitHandler
    public void onOverdue(BookOverdueEvent event) {
        log.info("Handling BookOverdueEvent for user {}", event.userId());
        notificationService.create(
                event.userId(),
                NotificationType.BOOK_OVERDUE,
                "Borrow record " + event.borrowId() + " is overdue. Due date was " + event.dueDate() + "."
        );
        notifyLibrarians(NotificationType.BOOK_OVERDUE,
                "Borrow record " + event.borrowId() + " is overdue.");
    }

    private void notifyLibrarians(NotificationType type, String message) {
        userServiceClient.librarianIds().forEach(librarianId ->
                notificationService.create(librarianId, type, message));
    }
}
