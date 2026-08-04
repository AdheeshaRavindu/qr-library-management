package com.slms.book.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.book.dto.BookCopyResponse;
import com.slms.book.dto.CopyStatusUpdateRequest;
import com.slms.book.service.BookCopyService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Service-to-service copy API for borrow-service (authenticate with {@code X-API-Key}).
 * <p>
 * {@code GET /{copyId}} — load copy before borrow.<br>
 * {@code PATCH /{copyId}/status} — set status (e.g. AVAILABLE → BORROWED on borrow, → AVAILABLE on return).
 * Book-service does not enforce transition rules; callers decide the target status.
 */
@RestController
@RequestMapping("/internal/copies")
public class InternalCopyController {

    private final BookCopyService bookCopyService;

    public InternalCopyController(BookCopyService bookCopyService) {
        this.bookCopyService = bookCopyService;
    }

    @GetMapping("/{copyId}")
    public ResponseEntity<ApiResponse<BookCopyResponse>> getCopy(@PathVariable Long copyId) {
        return ResponseEntity.ok(ApiResponse.ok(bookCopyService.getById(copyId)));
    }

    @PatchMapping("/{copyId}/status")
    public ResponseEntity<ApiResponse<BookCopyResponse>> updateStatus(
            @PathVariable Long copyId,
            @Valid @RequestBody CopyStatusUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(bookCopyService.updateStatus(copyId, request)));
    }
}
