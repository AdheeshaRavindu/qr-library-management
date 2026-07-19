package com.slms.borrow.scheduler;

import com.slms.borrow.entity.BorrowRecord;
import com.slms.borrow.messaging.LibraryEventPublisher;
import com.slms.borrow.repository.BorrowRecordRepository;
import com.slms.common.enums.BorrowStatus;
import com.slms.common.event.BookOverdueEvent;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Component
public class OverdueScheduler {

    private final BorrowRecordRepository borrowRecordRepository;
    private final LibraryEventPublisher eventPublisher;

    public OverdueScheduler(
            BorrowRecordRepository borrowRecordRepository,
            LibraryEventPublisher eventPublisher) {
        this.borrowRecordRepository = borrowRecordRepository;
        this.eventPublisher = eventPublisher;
    }

    @Scheduled(cron = "0 0 8 * * *")
    @Transactional
    public void markOverdueAndNotify() {
        List<BorrowRecord> overdueRecords = borrowRecordRepository.findByStatusAndDueDateBefore(
                BorrowStatus.ACTIVE, Instant.now());

        for (BorrowRecord record : overdueRecords) {
            if (record.getStatus() != BorrowStatus.OVERDUE) {
                record.setStatus(BorrowStatus.OVERDUE);
                borrowRecordRepository.save(record);
                eventPublisher.publishOverdue(new BookOverdueEvent(
                        record.getId(),
                        record.getCopyId(),
                        record.getUserId(),
                        record.getDueDate(),
                        Instant.now()
                ));
            }
        }
    }
}
