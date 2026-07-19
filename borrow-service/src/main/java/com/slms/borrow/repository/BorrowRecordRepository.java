package com.slms.borrow.repository;

import com.slms.borrow.entity.BorrowRecord;
import com.slms.common.enums.BorrowStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface BorrowRecordRepository extends JpaRepository<BorrowRecord, Long> {

    Optional<BorrowRecord> findByIdempotencyKey(String idempotencyKey);

    Optional<BorrowRecord> findFirstByCopyIdAndStatus(Long copyId, BorrowStatus status);

    Page<BorrowRecord> findByUserId(Long userId, Pageable pageable);

    List<BorrowRecord> findByUserIdAndStatus(Long userId, BorrowStatus status);

    List<BorrowRecord> findByStatusAndDueDateBefore(BorrowStatus status, Instant dueDate);
}
