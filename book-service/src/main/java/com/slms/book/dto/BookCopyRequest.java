package com.slms.book.dto;

import com.slms.common.enums.BookCopyStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record BookCopyRequest(
        @NotNull Long shelfId,
        @NotBlank String shelfCode,
        @NotNull BookCopyStatus status
) {
}
