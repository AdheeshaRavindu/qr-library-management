package com.slms.borrow.repository;

import com.slms.borrow.dto.UserBorrowStatsResponse;
import com.slms.borrow.entity.BorrowRecord;
import com.slms.common.enums.BorrowStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class BorrowRecordRepositoryImpl implements BorrowRecordRepositoryCustom {

    private final MongoTemplate mongoTemplate;

    public BorrowRecordRepositoryImpl(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @Override
    public Page<BorrowRecord> findFiltered(
            Long userId, BorrowStatus status, Instant from, Instant to, Pageable pageable) {
        List<Criteria> parts = new ArrayList<>();
        if (userId != null) {
            parts.add(Criteria.where("userId").is(userId));
        }
        if (status != null) {
            parts.add(Criteria.where("status").is(status));
        }
        if (from != null) {
            parts.add(Criteria.where("borrowedAt").gte(from));
        }
        if (to != null) {
            parts.add(Criteria.where("borrowedAt").lte(to));
        }

        Query query = new Query();
        if (!parts.isEmpty()) {
            query.addCriteria(new Criteria().andOperator(parts.toArray(Criteria[]::new)));
        }
        long total = mongoTemplate.count(query, BorrowRecord.class);
        query.with(pageable);
        List<BorrowRecord> content = mongoTemplate.find(query, BorrowRecord.class);
        return PageableExecutionUtils.getPage(content, pageable, () -> total);
    }

    @Override
    public List<UserBorrowStatsResponse> summarizeByUser(Instant now) {
        List<BorrowRecord> all = mongoTemplate.findAll(BorrowRecord.class);
        Map<Long, long[]> stats = new HashMap<>();
        for (BorrowRecord record : all) {
            long[] row = stats.computeIfAbsent(record.getUserId(), id -> new long[4]);
            row[0]++; // total
            if (record.getStatus() == BorrowStatus.ACTIVE) {
                row[1]++;
            }
            if (record.getStatus() == BorrowStatus.RETURNED) {
                row[2]++;
            }
            boolean overdue = record.getStatus() == BorrowStatus.OVERDUE
                    || (record.getStatus() == BorrowStatus.ACTIVE
                    && record.getDueDate() != null
                    && record.getDueDate().isBefore(now));
            if (overdue) {
                row[3]++;
            }
        }
        return stats.entrySet().stream()
                .map(e -> new UserBorrowStatsResponse(
                        e.getKey(),
                        e.getValue()[0],
                        e.getValue()[1],
                        e.getValue()[2],
                        e.getValue()[3]))
                .toList();
    }
}
