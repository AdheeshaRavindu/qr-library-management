package com.slms.borrow.entity;

import com.slms.common.enums.ReservationStatus;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "reservations")
@Getter
@Setter
public class Reservation {

    @Id
    private Long id;

    private Long titleId;

    private Long userId;

    private ReservationStatus status;

    private Integer queuePosition;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
