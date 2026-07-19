package com.slms.book.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.book.dto.BookTitleRequest;
import com.slms.book.dto.BookTitleResponse;
import com.slms.book.service.BookTitleService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/books")
public class BookTitleController {

    private final BookTitleService bookTitleService;

    public BookTitleController(BookTitleService bookTitleService) {
        this.bookTitleService = bookTitleService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<BookTitleResponse>>> search(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String author,
            @RequestParam(required = false) String isbn,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String language,
            @PageableDefault(size = 10, sort = "title", direction = Sort.Direction.ASC) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(bookTitleService.search(title, author, isbn, categoryId, language, pageable)));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<BookTitleResponse>>> searchAlias(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String author,
            @RequestParam(required = false) String isbn,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String language,
            @PageableDefault(size = 10, sort = "title", direction = Sort.Direction.ASC) Pageable pageable) {
        return search(title, author, isbn, categoryId, language, pageable);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookTitleResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(bookTitleService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BookTitleResponse>> create(@Valid @RequestBody BookTitleRequest request) {
        BookTitleResponse response = bookTitleService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Book title created", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<BookTitleResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody BookTitleRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Book title updated", bookTitleService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        bookTitleService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Book title deleted"));
    }
}
