package com.slms.user.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.common.enums.ApprovalStatus;
import com.slms.common.enums.UserRole;
import com.slms.user.dto.ApprovalUpdateRequest;
import com.slms.user.dto.UserRequest;
import com.slms.user.dto.UserResponse;
import com.slms.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@Tag(name = "Users", description = "User CRUD, approval workflow, and payment slip download")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @Operation(summary = "List users", description = "Optional filters: role, approvalStatus. Supports paging.")
    @GetMapping
    public ResponseEntity<ApiResponse<Page<UserResponse>>> getUsers(
            @RequestParam(required = false) UserRole role,
            @RequestParam(required = false) ApprovalStatus approvalStatus,
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getUsers(role, approvalStatus, pageable)));
    }

    @Operation(summary = "Get user by id")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> getUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getUser(id)));
    }

    @Operation(summary = "Create user")
    @PostMapping
    public ResponseEntity<ApiResponse<UserResponse>> createUser(@Valid @RequestBody UserRequest request) {
        UserResponse response = userService.createUser(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("User created", response));
    }

    @Operation(summary = "Update user")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UserRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("User updated", userService.updateUser(id, request)));
    }

    @Operation(summary = "Update approval status", description = "Set PENDING, APPROVED, or REJECTED for a registration.")
    @PatchMapping("/{id}/approval")
    public ResponseEntity<ApiResponse<UserResponse>> updateApproval(
            @PathVariable Long id,
            @Valid @RequestBody ApprovalUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Approval updated",
                userService.updateApproval(id, request.status())));
    }

    @Operation(summary = "Download payment slip")
    @GetMapping("/{id}/payment-slip")
    public ResponseEntity<Resource> paymentSlip(@PathVariable Long id) {
        UserService.SlipFile slip = userService.getPaymentSlip(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + slip.filename() + "\"")
                .contentType(slip.mediaType())
                .body(slip.resource());
    }

    @Operation(summary = "Delete user")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.ok("User deleted"));
    }
}
