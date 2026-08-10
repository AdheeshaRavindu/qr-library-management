package com.slms.user.config;

import com.slms.common.mongo.MongoSequenceService;
import com.slms.common.mongo.SequencedIdMongoEventListener;
import com.slms.user.entity.Shelf;
import com.slms.user.entity.User;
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
    public SequencedIdMongoEventListener<User> userIdListener(MongoSequenceService sequenceService) {
        return new SequencedIdMongoEventListener<>(
                sequenceService, "users", User.class, User::getId, User::setId);
    }

    @Bean
    public SequencedIdMongoEventListener<Shelf> shelfIdListener(MongoSequenceService sequenceService) {
        return new SequencedIdMongoEventListener<>(
                sequenceService, "shelves", Shelf.class, Shelf::getId, Shelf::setId);
    }
}
