package com.slms.book.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record BookTitleRequest(
        @NotBlank String isbn,
        @NotBlank String title,
        @NotBlank String author,
        String publisher,
        String edition,
        String language,
        String description,
        Long categoryId
) {
}
