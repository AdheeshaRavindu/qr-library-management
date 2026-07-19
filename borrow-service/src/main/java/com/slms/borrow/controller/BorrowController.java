package com.slms.borrow.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.common.enums.BorrowStatus;
import com.slms.borrow.dto.BorrowRequest;
import com.slms.borrow.dto.BorrowResponse;
import com.slms.borrow.dto.ReturnRequest;
import com.slms.borrow.dto.UserBorrowStatsResponse;
import com.slms.borrow.service.BorrowService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.time.Instant;

@RestController
public class BorrowController {

    private final BorrowService borrowService;

    public BorrowController(BorrowService borrowService) {
        this.borrowService = borrowService;
    }

    @PostMapping("/api/borrow")
    public ResponseEntity<ApiResponse<BorrowResponse>> borrow(
            @Valid @RequestBody BorrowRequest request,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey) {
        BorrowResponse response = borrowService.borrow(request, idempotencyKey);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Book borrowed successfully", response));
    }

    @PostMapping("/api/return")
    public ResponseEntity<ApiResponse<BorrowResponse>> returnBook(@Valid @RequestBody ReturnRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Book returned successfully", borrowService.returnBook(request)));
    }

    @GetMapping("/api/borrow/history")
    public ResponseEntity<ApiResponse<Page<BorrowResponse>>> history(
            @RequestParam Long userId,
            Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(borrowService.history(userId, pageable)));
    }

    @GetMapping("/api/borrow/records")
    public ResponseEntity<ApiResponse<Page<BorrowResponse>>> records(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) BorrowStatus status,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to,
            Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(borrowService.records(userId, status, from, to, pageable)));
    }

    @GetMapping("/api/borrow/user-stats")
    public ResponseEntity<ApiResponse<List<UserBorrowStatsResponse>>> userStats() {
        return ResponseEntity.ok(ApiResponse.ok(borrowService.userStats()));
    }

    @GetMapping("/api/borrow/{id}")
    public ResponseEntity<ApiResponse<BorrowResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(borrowService.getById(id)));
    }

    @GetMapping("/api/borrow/current")
    public ResponseEntity<ApiResponse<List<BorrowResponse>>> current(@RequestParam Long userId) {
        return ResponseEntity.ok(ApiResponse.ok(borrowService.current(userId)));
    }

    @GetMapping("/api/borrow/overdue")
    public ResponseEntity<ApiResponse<List<BorrowResponse>>> overdue() {
        return ResponseEntity.ok(ApiResponse.ok(borrowService.overdue()));
    }
}
