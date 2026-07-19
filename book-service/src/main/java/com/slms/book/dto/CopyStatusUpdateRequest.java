package com.slms.book.dto;

import com.slms.common.enums.BookCopyStatus;
import jakarta.validation.constraints.NotNull;

public record CopyStatusUpdateRequest(
        @NotNull BookCopyStatus status
) {
}
