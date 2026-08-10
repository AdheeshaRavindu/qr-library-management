package com.slms.book.config;

import com.slms.book.entity.BookCopy;
import com.slms.book.entity.BookTitle;
import com.slms.book.entity.Category;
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
    public SequencedIdMongoEventListener<Category> categoryIdListener(MongoSequenceService sequenceService) {
        return new SequencedIdMongoEventListener<>(
                sequenceService, "categories", Category.class, Category::getId, Category::setId);
    }

    @Bean
    public SequencedIdMongoEventListener<BookTitle> titleIdListener(MongoSequenceService sequenceService) {
        return new SequencedIdMongoEventListener<>(
                sequenceService, "book_titles", BookTitle.class, BookTitle::getId, BookTitle::setId);
    }

    @Bean
    public SequencedIdMongoEventListener<BookCopy> copyIdListener(MongoSequenceService sequenceService) {
        return new SequencedIdMongoEventListener<>(
                sequenceService, "book_copies", BookCopy.class, BookCopy::getId, BookCopy::setId);
    }
}
