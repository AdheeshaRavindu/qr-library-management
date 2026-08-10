package com.slms.borrow.repository;

import com.slms.borrow.dto.UserBorrowStatsResponse;
import com.slms.borrow.entity.BorrowRecord;
import com.slms.common.enums.BorrowStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.Instant;
import java.util.List;

public interface BorrowRecordRepositoryCustom {

    Page<BorrowRecord> findFiltered(Long userId, BorrowStatus status, Instant from, Instant to, Pageable pageable);

    List<UserBorrowStatsResponse> summarizeByUser(Instant now);
}
