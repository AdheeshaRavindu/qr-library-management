package com.slms.user.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.user.dto.ShelfRequest;
import com.slms.user.dto.ShelfResponse;
import com.slms.user.service.ShelfService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shelves")
public class ShelfController {

    private final ShelfService shelfService;

    public ShelfController(ShelfService shelfService) {
        this.shelfService = shelfService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ShelfResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(shelfService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ShelfResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(shelfService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ShelfResponse>> create(@Valid @RequestBody ShelfRequest request) {
        ShelfResponse response = shelfService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Shelf created", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ShelfResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody ShelfRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Shelf updated", shelfService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        shelfService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Shelf deleted"));
    }
}
