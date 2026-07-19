package com.slms.common.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record EmailPasswordLoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
) {
}
