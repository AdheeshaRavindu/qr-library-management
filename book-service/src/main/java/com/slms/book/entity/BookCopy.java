package com.slms.book.entity;

import com.slms.common.enums.BookCopyStatus;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "book_copies")
@Getter
@Setter
public class BookCopy {

    @Id
    private Long id;

    @Indexed(unique = true)
    private String copyCode;

    @Indexed(unique = true)
    private String qrToken;

    private Long titleId;

    private Long shelfId;

    private String shelfCode;

    private BookCopyStatus status = BookCopyStatus.AVAILABLE;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
