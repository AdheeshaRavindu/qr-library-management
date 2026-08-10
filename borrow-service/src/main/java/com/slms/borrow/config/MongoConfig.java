package com.slms.borrow.config;

import com.slms.borrow.entity.BorrowRecord;
import com.slms.borrow.entity.Reservation;
import com.slms.common.mongo.MongoSequenceService;
import com.slms.common.mongo.SequencedIdMongoEventListener;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.data.mongodb.core.MongoOperations;

@Configuration
@EnableMongoAuditing
public class MongoConfig {

    @Bean
    public MongoSequenceService mongoSequenceService(MongoOperations mongoOperations) {
        return new MongoSequenceService(mongoOperations);
    }

    @Bean
    public SequencedIdMongoEventListener<BorrowRecord> borrowRecordIdListener(MongoSequenceService sequenceService) {
        return new SequencedIdMongoEventListener<>(
                sequenceService, "borrow_records", BorrowRecord.class, BorrowRecord::getId, BorrowRecord::setId);
    }

    @Bean
    public SequencedIdMongoEventListener<Reservation> reservationIdListener(MongoSequenceService sequenceService) {
        return new SequencedIdMongoEventListener<>(
                sequenceService, "reservations", Reservation.class, Reservation::getId, Reservation::setId);
    }
}
