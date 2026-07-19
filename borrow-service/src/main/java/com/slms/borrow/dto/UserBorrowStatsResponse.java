package com.slms.borrow.dto;

public record UserBorrowStatsResponse(
        Long userId,
        Long totalBorrowed,
        Long activeBorrowed,
        Long returned,
        Long overdue
) {
}
