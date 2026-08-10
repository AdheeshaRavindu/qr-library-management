package com.slms.notification.config;

import com.slms.common.mongo.MongoSequenceService;
import com.slms.common.mongo.SequencedIdMongoEventListener;
import com.slms.notification.entity.Notification;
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
    public SequencedIdMongoEventListener<Notification> notificationIdListener(MongoSequenceService sequenceService) {
        return new SequencedIdMongoEventListener<>(
                sequenceService, "notifications", Notification.class, Notification::getId, Notification::setId);
    }
}
