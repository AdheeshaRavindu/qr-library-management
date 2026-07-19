package com.slms.common.messaging;

public final class RabbitMqConstants {

    public static final String EXCHANGE = "library.events";
    public static final String NOTIFICATION_QUEUE = "notification.queue";

    public static final String ROUTING_BOOK_BORROWED = "book.borrowed";
    public static final String ROUTING_BOOK_RETURNED = "book.returned";
    public static final String ROUTING_BOOK_AVAILABLE = "book.available";
    public static final String ROUTING_RESERVATION_CREATED = "reservation.created";
    public static final String ROUTING_BOOK_OVERDUE = "book.overdue";

    private RabbitMqConstants() {
    }
}
