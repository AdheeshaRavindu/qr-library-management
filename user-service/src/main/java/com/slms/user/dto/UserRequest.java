package com.slms.user.dto;

import com.slms.common.enums.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UserRequest(
        @NotBlank String googleId,
        @NotBlank String fullName,
        @NotBlank @Email String email,
        String phone,
        @NotNull UserRole role
) {
}
