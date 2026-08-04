package com.slms.book.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.book.dto.BookTitleRequest;
import com.slms.book.dto.BookTitleResponse;
import com.slms.book.service.BookTitleService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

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

    @PostMapping(value = "/{id}/cover", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<BookTitleResponse>> uploadCover(
            @PathVariable Long id,
            @RequestParam("cover") MultipartFile cover) {
        return ResponseEntity.ok(ApiResponse.ok("Cover image uploaded", bookTitleService.uploadCover(id, cover)));
    }

    @GetMapping("/{id}/cover")
    public ResponseEntity<Resource> getCover(@PathVariable Long id) {
        BookTitleService.CoverFile cover = bookTitleService.getCover(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + cover.filename() + "\"")
                .contentType(cover.mediaType())
                .body(cover.resource());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        bookTitleService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Book title deleted"));
    }
}
