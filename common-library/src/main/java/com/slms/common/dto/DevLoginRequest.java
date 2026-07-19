package com.slms.common.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record DevLoginRequest(
        @NotBlank(message = "Email is required")
        @Email
        String email
) {
}
