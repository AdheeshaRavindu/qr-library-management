package com.slms.common.mongo;

import org.springframework.data.mongodb.core.mapping.event.AbstractMongoEventListener;
import org.springframework.data.mongodb.core.mapping.event.BeforeConvertEvent;

import java.util.function.BiConsumer;
import java.util.function.Function;

/**
 * Assigns a Long id from {@link MongoSequenceService} before first insert.
 * Filters by {@code domainType} because generic listeners otherwise receive all entity events.
 */
public class SequencedIdMongoEventListener<T> extends AbstractMongoEventListener<T> {

    private final MongoSequenceService sequenceService;
    private final String sequenceName;
    private final Class<T> domainType;
    private final Function<T, Long> idGetter;
    private final BiConsumer<T, Long> idSetter;

    public SequencedIdMongoEventListener(
            MongoSequenceService sequenceService,
            String sequenceName,
            Class<T> domainType,
            Function<T, Long> idGetter,
            BiConsumer<T, Long> idSetter) {
        this.sequenceService = sequenceService;
        this.sequenceName = sequenceName;
        this.domainType = domainType;
        this.idGetter = idGetter;
        this.idSetter = idSetter;
    }

    @Override
    public void onBeforeConvert(BeforeConvertEvent<T> event) {
        Object source = event.getSource();
        if (!domainType.isInstance(source)) {
            return;
        }
        T entity = domainType.cast(source);
        if (idGetter.apply(entity) == null) {
            idSetter.accept(entity, sequenceService.nextLong(sequenceName));
        }
    }
}
