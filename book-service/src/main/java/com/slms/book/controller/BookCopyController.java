package com.slms.book.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.book.dto.BookCopyRequest;
import com.slms.book.dto.BookCopyResponse;
import com.slms.book.dto.CopyStatusUpdateRequest;
import com.slms.book.service.BookCopyService;
import com.slms.book.service.QrCodeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class BookCopyController {

    private final BookCopyService bookCopyService;
    private final QrCodeService qrCodeService;

    public BookCopyController(BookCopyService bookCopyService, QrCodeService qrCodeService) {
        this.bookCopyService = bookCopyService;
        this.qrCodeService = qrCodeService;
    }

    @GetMapping("/api/books/{titleId}/copies")
    public ResponseEntity<ApiResponse<List<BookCopyResponse>>> getCopies(@PathVariable Long titleId) {
        return ResponseEntity.ok(ApiResponse.ok(bookCopyService.getByTitleId(titleId)));
    }

    @PostMapping("/api/books/{titleId}/copies")
    public ResponseEntity<ApiResponse<BookCopyResponse>> createCopy(
            @PathVariable Long titleId,
            @Valid @RequestBody(required = false) BookCopyRequest request) {
        BookCopyRequest payload = request != null
                ? request
                : new BookCopyRequest(null, null, com.slms.common.enums.BookCopyStatus.AVAILABLE);
        BookCopyResponse response = bookCopyService.createCopy(titleId, payload);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Book copy created", response));
    }

    @GetMapping("/api/copies/{copyId}")
    public ResponseEntity<ApiResponse<BookCopyResponse>> getCopy(@PathVariable Long copyId) {
        return ResponseEntity.ok(ApiResponse.ok(bookCopyService.getById(copyId)));
    }

    @PatchMapping("/api/copies/{copyId}/status")
    public ResponseEntity<ApiResponse<BookCopyResponse>> updateStatus(
            @PathVariable Long copyId,
            @Valid @RequestBody CopyStatusUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Copy status updated", bookCopyService.updateStatus(copyId, request)));
    }

    @DeleteMapping("/api/copies/{copyId}")
    public ResponseEntity<ApiResponse<Void>> deleteCopy(@PathVariable Long copyId) {
        bookCopyService.deleteCopy(copyId);
        return ResponseEntity.ok(ApiResponse.ok("Book copy deleted"));
    }

    @GetMapping("/api/copies/scan/{qrToken}")
    public ResponseEntity<ApiResponse<BookCopyResponse>> scan(@PathVariable String qrToken) {
        return ResponseEntity.ok(ApiResponse.ok(bookCopyService.scanByQrToken(qrToken)));
    }

    @GetMapping(value = "/api/copies/{copyId}/qr", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> downloadQr(@PathVariable Long copyId) {
        BookCopyResponse copy = bookCopyService.getById(copyId);
        byte[] png = qrCodeService.generateLabelPng(
                copy.qrToken(),
                copy.title(),
                copy.author(),
                copy.copyCode(),
                copy.shelfCode(),
                300);
        String safeCode = copy.copyCode() != null ? copy.copyCode().replaceAll("[^A-Za-z0-9_-]", "") : String.valueOf(copyId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=qr-" + safeCode + ".png")
                .body(png);
    }
}
