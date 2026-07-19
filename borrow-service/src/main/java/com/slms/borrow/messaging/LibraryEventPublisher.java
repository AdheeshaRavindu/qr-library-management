package com.slms.borrow.messaging;

import com.slms.common.event.*;
import com.slms.common.messaging.RabbitMqConstants;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class LibraryEventPublisher {

    private final RabbitTemplate rabbitTemplate;

    public LibraryEventPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishBorrowed(BookBorrowedEvent event) {
        rabbitTemplate.convertAndSend(RabbitMqConstants.EXCHANGE, RabbitMqConstants.ROUTING_BOOK_BORROWED, event);
    }

    public void publishReturned(BookReturnedEvent event) {
        rabbitTemplate.convertAndSend(RabbitMqConstants.EXCHANGE, RabbitMqConstants.ROUTING_BOOK_RETURNED, event);
    }

    public void publishAvailable(BookAvailableEvent event) {
        rabbitTemplate.convertAndSend(RabbitMqConstants.EXCHANGE, RabbitMqConstants.ROUTING_BOOK_AVAILABLE, event);
    }

    public void publishReservationCreated(ReservationCreatedEvent event) {
        rabbitTemplate.convertAndSend(RabbitMqConstants.EXCHANGE, RabbitMqConstants.ROUTING_RESERVATION_CREATED, event);
    }

    public void publishOverdue(BookOverdueEvent event) {
        rabbitTemplate.convertAndSend(RabbitMqConstants.EXCHANGE, RabbitMqConstants.ROUTING_BOOK_OVERDUE, event);
    }
}
