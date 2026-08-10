package com.slms.borrow.entity;

import com.slms.common.enums.BorrowStatus;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "borrow_records")
@Getter
@Setter
public class BorrowRecord {

    @Id
    private Long id;

    private Long copyId;

    private Long titleId;

    private Long userId;

    private BorrowStatus status;

    private Instant borrowedAt;

    private Instant dueDate;

    private Instant returnedAt;

    @Indexed(unique = true, sparse = true)
    private String idempotencyKey;

    @CreatedDate
    private Instant createdAt;
}
