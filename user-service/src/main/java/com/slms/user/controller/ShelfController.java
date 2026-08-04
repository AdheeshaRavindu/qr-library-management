package com.slms.user.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.user.dto.ShelfRequest;
import com.slms.user.dto.ShelfResponse;
import com.slms.user.service.ShelfService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shelves")
@Tag(name = "Shelves", description = "Physical shelf locations for book copies")
public class ShelfController {

    private final ShelfService shelfService;

    public ShelfController(ShelfService shelfService) {
        this.shelfService = shelfService;
    }

    @Operation(summary = "List shelves")
    @GetMapping
    public ResponseEntity<ApiResponse<List<ShelfResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(shelfService.getAll()));
    }

    @Operation(summary = "Get shelf by id")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ShelfResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(shelfService.getById(id)));
    }

    @Operation(summary = "Create shelf")
    @PostMapping
    public ResponseEntity<ApiResponse<ShelfResponse>> create(@Valid @RequestBody ShelfRequest request) {
        ShelfResponse response = shelfService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Shelf created", response));
    }

    @Operation(summary = "Update shelf")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ShelfResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody ShelfRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Shelf updated", shelfService.update(id, request)));
    }

    @Operation(summary = "Delete shelf")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        shelfService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Shelf deleted"));
    }
}
