package com.slms.common.mongo;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoOperations;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;

/**
 * Generates numeric Long IDs via a MongoDB counters collection for document primary keys.
 */
public class MongoSequenceService {

    private final MongoOperations mongoOperations;

    public MongoSequenceService(MongoOperations mongoOperations) {
        this.mongoOperations = mongoOperations;
    }

    public long nextLong(String sequenceName) {
        Query query = Query.query(Criteria.where("_id").is(sequenceName));
        Update update = new Update().inc("seq", 1L);
        FindAndModifyOptions options = FindAndModifyOptions.options().returnNew(true).upsert(true);
        Counter counter = mongoOperations.findAndModify(query, update, options, Counter.class);
        if (counter == null || counter.seq == null) {
            throw new IllegalStateException("Failed to allocate sequence: " + sequenceName);
        }
        return counter.seq;
    }

    @Document(collection = "counters")
    public static class Counter {
        @Id
        public String id;
        public Long seq;
    }
}
