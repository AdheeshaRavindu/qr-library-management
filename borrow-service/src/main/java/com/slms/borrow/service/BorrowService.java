package com.slms.borrow.service;

import com.slms.borrow.client.BookServiceClient;
import com.slms.borrow.client.UserServiceClient;
import com.slms.borrow.dto.BorrowRequest;
import com.slms.borrow.dto.BorrowResponse;
import com.slms.borrow.dto.ReturnRequest;
import com.slms.borrow.dto.UserBorrowStatsResponse;
import com.slms.borrow.entity.BorrowRecord;
import com.slms.borrow.messaging.LibraryEventPublisher;
import com.slms.borrow.repository.BorrowRecordRepository;
import com.slms.borrow.repository.ReservationRepository;
import com.slms.common.enums.BookCopyStatus;
import com.slms.common.enums.BorrowStatus;
import com.slms.common.enums.ReservationStatus;
import com.slms.common.event.BookAvailableEvent;
import com.slms.common.event.BookBorrowedEvent;
import com.slms.common.event.BookReturnedEvent;
import com.slms.common.exception.BusinessException;
import com.slms.common.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@Service
public class BorrowService {

    private final BorrowRecordRepository borrowRecordRepository;
    private final ReservationRepository reservationRepository;
    private final ReservationService reservationService;
    private final BookServiceClient bookServiceClient;
    private final UserServiceClient userServiceClient;
    private final LibraryEventPublisher eventPublisher;
    private final int loanDays;

    public BorrowService(
            BorrowRecordRepository borrowRecordRepository,
            ReservationRepository reservationRepository,
            ReservationService reservationService,
            BookServiceClient bookServiceClient,
            UserServiceClient userServiceClient,
            LibraryEventPublisher eventPublisher,
            @Value("${slms.borrow.loan-days:14}") int loanDays) {
        this.borrowRecordRepository = borrowRecordRepository;
        this.reservationRepository = reservationRepository;
        this.reservationService = reservationService;
        this.bookServiceClient = bookServiceClient;
        this.userServiceClient = userServiceClient;
        this.eventPublisher = eventPublisher;
        this.loanDays = loanDays;
    }

    @Transactional
    public BorrowResponse borrow(BorrowRequest request, String idempotencyKey) {
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<BorrowRecord> existing = borrowRecordRepository.findByIdempotencyKey(idempotencyKey);
            if (existing.isPresent()) {
                return toResponse(existing.get());
            }
        }

        userServiceClient.getUser(request.userId());
        BookServiceClient.CopyInfo copy = bookServiceClient.getCopy(request.copyId());

        if (copy.status() != BookCopyStatus.AVAILABLE) {
            throw new BusinessException("Book copy is not available for borrowing");
        }

        borrowRecordRepository.findFirstByCopyIdAndStatus(request.copyId(), BorrowStatus.ACTIVE)
                .ifPresent(record -> {
                    throw new BusinessException("Book copy is already borrowed");
                });

        Instant now = Instant.now();
        BorrowRecord record = new BorrowRecord();
        record.setCopyId(copy.id());
        record.setTitleId(copy.titleId());
        record.setUserId(request.userId());
        record.setStatus(BorrowStatus.ACTIVE);
        record.setBorrowedAt(now);
        record.setDueDate(now.plus(loanDays, ChronoUnit.DAYS));
        record.setIdempotencyKey(idempotencyKey);

        BorrowRecord saved = borrowRecordRepository.save(record);
        bookServiceClient.updateCopyStatus(copy.id(), BookCopyStatus.BORROWED);
        reservationService.fulfillOnBorrow(copy.titleId(), request.userId());

        eventPublisher.publishBorrowed(new BookBorrowedEvent(
                saved.getId(),
                saved.getCopyId(),
                saved.getTitleId(),
                saved.getUserId(),
                saved.getBorrowedAt(),
                saved.getDueDate()
        ));

        return toResponse(saved);
    }

    @Transactional
    public BorrowResponse returnBook(ReturnRequest request) {
        BorrowRecord record = borrowRecordRepository.findFirstByCopyIdAndStatus(request.copyId(), BorrowStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Active borrow record not found for copy"));

        Instant now = Instant.now();
        record.setStatus(BorrowStatus.RETURNED);
        record.setReturnedAt(now);
        BorrowRecord saved = borrowRecordRepository.save(record);

        bookServiceClient.updateCopyStatus(request.copyId(), BookCopyStatus.AVAILABLE);

        eventPublisher.publishReturned(new BookReturnedEvent(
                saved.getId(),
                saved.getCopyId(),
                saved.getTitleId(),
                saved.getUserId(),
                now
        ));

        reservationRepository.findFirstByTitleIdAndStatusOrderByQueuePositionAsc(
                        saved.getTitleId(), ReservationStatus.WAITING)
                .ifPresent(reservation -> {
                    reservation.setStatus(ReservationStatus.READY);
                    reservationRepository.save(reservation);
                    eventPublisher.publishAvailable(new BookAvailableEvent(
                            saved.getCopyId(),
                            saved.getTitleId(),
                            reservation.getId(),
                            reservation.getUserId(),
                            now
                    ));
                });

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public Page<BorrowResponse> history(Long userId, Pageable pageable) {
        return borrowRecordRepository.findByUserId(userId, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<BorrowResponse> records(
            Long userId,
            BorrowStatus status,
            Instant from,
            Instant to,
            Pageable pageable) {
        Specification<BorrowRecord> specification = Specification.allOf(
                userId == null ? null : (root, query, builder) -> builder.equal(root.get("userId"), userId),
                status == null ? null : (root, query, builder) -> builder.equal(root.get("status"), status),
                from == null ? null : (root, query, builder) -> builder.greaterThanOrEqualTo(root.get("borrowedAt"), from),
                to == null ? null : (root, query, builder) -> builder.lessThanOrEqualTo(root.get("borrowedAt"), to)
        );
        return borrowRecordRepository.findAll(specification, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public List<UserBorrowStatsResponse> userStats() {
        return borrowRecordRepository.summarizeByUser(Instant.now());
    }

    @Transactional(readOnly = true)
    public BorrowResponse getById(Long id) {
        return toResponse(findRecord(id));
    }

    @Transactional(readOnly = true)
    public List<BorrowResponse> current(Long userId) {
        return borrowRecordRepository.findByUserIdAndStatus(userId, BorrowStatus.ACTIVE)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<BorrowResponse> overdue() {
        return borrowRecordRepository.findByStatusAndDueDateBefore(BorrowStatus.ACTIVE, Instant.now())
                .stream().map(this::toResponse).toList();
    }

    private BorrowRecord findRecord(Long id) {
        return borrowRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Borrow record not found: " + id));
    }

    private BorrowResponse toResponse(BorrowRecord record) {
        return new BorrowResponse(
                record.getId(),
                record.getCopyId(),
                record.getTitleId(),
                record.getUserId(),
                record.getStatus(),
                record.getBorrowedAt(),
                record.getDueDate(),
                record.getReturnedAt()
        );
    }
}
