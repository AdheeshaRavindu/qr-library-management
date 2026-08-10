package com.slms.book.entity;

import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "book_titles")
@Getter
@Setter
public class BookTitle {

    @Id
    private Long id;

    @Indexed(unique = true)
    private String isbn;

    private String title;

    private String author;

    private String publisher;
    private String edition;
    private String language;
    private String description;

    /** Relative filename under slms.uploads.dir; null when no cover. */
    private String coverImagePath;

    private Long categoryId;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
