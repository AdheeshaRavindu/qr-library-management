package com.slms.borrow.dto;

import jakarta.validation.constraints.NotNull;

public record ReturnRequest(
        @NotNull Long copyId
) {
}
