package com.slms.borrow.repository;

import com.slms.borrow.entity.BorrowRecord;
import com.slms.common.enums.BorrowStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface BorrowRecordRepository extends JpaRepository<BorrowRecord, Long>, JpaSpecificationExecutor<BorrowRecord> {

    Optional<BorrowRecord> findByIdempotencyKey(String idempotencyKey);

    Optional<BorrowRecord> findFirstByCopyIdAndStatus(Long copyId, BorrowStatus status);

    Page<BorrowRecord> findByUserId(Long userId, Pageable pageable);

    List<BorrowRecord> findByUserIdAndStatus(Long userId, BorrowStatus status);

    List<BorrowRecord> findByStatusAndDueDateBefore(BorrowStatus status, Instant dueDate);

    @Query("""
            select new com.slms.borrow.dto.UserBorrowStatsResponse(
                record.userId,
                count(record),
                sum(case when record.status = com.slms.common.enums.BorrowStatus.ACTIVE then 1 else 0 end),
                sum(case when record.status = com.slms.common.enums.BorrowStatus.RETURNED then 1 else 0 end),
                sum(case when record.status = com.slms.common.enums.BorrowStatus.OVERDUE
                         or (record.status = com.slms.common.enums.BorrowStatus.ACTIVE and record.dueDate < :now)
                         then 1 else 0 end)
            )
            from BorrowRecord record
            group by record.userId
            """)
    List<com.slms.borrow.dto.UserBorrowStatsResponse> summarizeByUser(@Param("now") Instant now);
}
