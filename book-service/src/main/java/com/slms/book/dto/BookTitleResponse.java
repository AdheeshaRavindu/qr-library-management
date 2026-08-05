package com.slms.book.dto;

import java.time.Instant;

public record BookTitleResponse(
        Long id,
        String isbn,
        String title,
        String author,
        String publisher,
        String edition,
        String language,
        String description,
        Long categoryId,
        String categoryName,
        long availableCopies,
        long totalCopies,
        boolean hasCoverImage,
        Instant createdAt
) {
}
