package com.slms.borrow.repository;

import com.slms.borrow.entity.Reservation;
import com.slms.common.enums.ReservationStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ReservationRepository extends MongoRepository<Reservation, Long> {

    List<Reservation> findByTitleIdAndStatusOrderByQueuePositionAsc(Long titleId, ReservationStatus status);

    List<Reservation> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<Reservation> findFirstByTitleIdAndStatusOrderByQueuePositionAsc(Long titleId, ReservationStatus status);

    long countByTitleIdAndStatus(Long titleId, ReservationStatus status);

    Optional<Reservation> findByTitleIdAndUserIdAndStatus(Long titleId, Long userId, ReservationStatus status);

    Optional<Reservation> findByTitleIdAndUserIdAndStatusIn(
            Long titleId, Long userId, Collection<ReservationStatus> statuses);
}
