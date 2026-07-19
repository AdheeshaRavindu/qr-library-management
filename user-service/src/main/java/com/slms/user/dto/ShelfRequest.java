package com.slms.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ShelfRequest(
        @NotBlank String code,
        @NotNull Integer floor,
        String section,
        Integer capacity,
        String description
) {
}
