package com.slms.borrow.controller;

import com.slms.common.dto.ApiResponse;
import com.slms.borrow.dto.ReservationRequest;
import com.slms.borrow.dto.ReservationResponse;
import com.slms.borrow.service.ReservationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ReservationResponse>> create(@Valid @RequestBody ReservationRequest request) {
        ReservationResponse response = reservationService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Reservation created", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ReservationResponse>>> getAll(@RequestParam(required = false) Long userId) {
        return ResponseEntity.ok(ApiResponse.ok(reservationService.getAll(userId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ReservationResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(reservationService.getById(id)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<ReservationResponse>> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Reservation cancelled", reservationService.cancel(id)));
    }
}
