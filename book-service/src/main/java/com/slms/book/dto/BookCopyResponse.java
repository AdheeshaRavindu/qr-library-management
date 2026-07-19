package com.slms.book.dto;

import com.slms.common.enums.BookCopyStatus;

import java.time.Instant;

public record BookCopyResponse(
        Long id,
        String copyCode,
        String qrToken,
        Long titleId,
        String title,
        String author,
        String isbn,
        Long shelfId,
        String shelfCode,
        BookCopyStatus status,
        Instant createdAt
) {
}
