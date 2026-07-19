package com.slms.borrow.service;

import com.slms.borrow.client.UserServiceClient;
import com.slms.borrow.dto.ReservationRequest;
import com.slms.borrow.dto.ReservationResponse;
import com.slms.borrow.entity.Reservation;
import com.slms.borrow.messaging.LibraryEventPublisher;
import com.slms.borrow.repository.ReservationRepository;
import com.slms.common.enums.ReservationStatus;
import com.slms.common.event.ReservationCreatedEvent;
import com.slms.common.exception.BusinessException;
import com.slms.common.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final UserServiceClient userServiceClient;
    private final LibraryEventPublisher eventPublisher;

    public ReservationService(
            ReservationRepository reservationRepository,
            UserServiceClient userServiceClient,
            LibraryEventPublisher eventPublisher) {
        this.reservationRepository = reservationRepository;
        this.userServiceClient = userServiceClient;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public ReservationResponse create(ReservationRequest request) {
        userServiceClient.getUser(request.userId());

        reservationRepository.findByTitleIdAndUserIdAndStatus(
                        request.titleId(), request.userId(), ReservationStatus.WAITING)
                .ifPresent(existing -> {
                    throw new BusinessException("User already has an active reservation for this title");
                });

        reservationRepository.findByTitleIdAndUserIdAndStatus(
                        request.titleId(), request.userId(), ReservationStatus.READY)
                .ifPresent(existing -> {
                    throw new BusinessException("User already has a ready reservation for this title");
                });

        int nextPosition = (int) reservationRepository.countByTitleIdAndStatus(
                request.titleId(), ReservationStatus.WAITING) + 1;

        Reservation reservation = new Reservation();
        reservation.setTitleId(request.titleId());
        reservation.setUserId(request.userId());
        reservation.setStatus(ReservationStatus.WAITING);
        reservation.setQueuePosition(nextPosition);

        Reservation saved = reservationRepository.save(reservation);

        eventPublisher.publishReservationCreated(new ReservationCreatedEvent(
                saved.getId(),
                saved.getTitleId(),
                saved.getUserId(),
                Instant.now()
        ));

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getAll(Long userId) {
        if (userId != null) {
            return reservationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                    .stream().map(this::toResponse).toList();
        }
        return reservationRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ReservationResponse getById(Long id) {
        return toResponse(findReservation(id));
    }

    @Transactional
    public ReservationResponse cancel(Long id) {
        Reservation reservation = findReservation(id);
        if (reservation.getStatus() == ReservationStatus.CANCELLED
                || reservation.getStatus() == ReservationStatus.FULFILLED) {
            return toResponse(reservation);
        }
        Long titleId = reservation.getTitleId();
        reservation.setStatus(ReservationStatus.CANCELLED);
        Reservation saved = reservationRepository.save(reservation);
        reindexWaiting(titleId);
        return toResponse(saved);
    }

    /**
     * When a student borrows a title, fulfill their WAITING/READY hold and compact the queue.
     */
    @Transactional
    public void fulfillOnBorrow(Long titleId, Long userId) {
        reservationRepository.findByTitleIdAndUserIdAndStatusIn(
                        titleId,
                        userId,
                        List.of(ReservationStatus.WAITING, ReservationStatus.READY))
                .ifPresent(reservation -> {
                    reservation.setStatus(ReservationStatus.FULFILLED);
                    reservationRepository.save(reservation);
                    reindexWaiting(titleId);
                });
    }

    @Transactional
    public void reindexWaiting(Long titleId) {
        List<Reservation> waiting = reservationRepository
                .findByTitleIdAndStatusOrderByQueuePositionAsc(titleId, ReservationStatus.WAITING);
        int position = 1;
        for (Reservation reservation : waiting) {
            if (reservation.getQueuePosition() != position) {
                reservation.setQueuePosition(position);
                reservationRepository.save(reservation);
            }
            position++;
        }
    }

    private Reservation findReservation(Long id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found: " + id));
    }

    private ReservationResponse toResponse(Reservation reservation) {
        return new ReservationResponse(
                reservation.getId(),
                reservation.getTitleId(),
                reservation.getUserId(),
                reservation.getStatus(),
                reservation.getQueuePosition(),
                reservation.getCreatedAt()
        );
    }
}
