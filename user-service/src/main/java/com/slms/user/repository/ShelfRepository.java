package com.slms.user.repository;

import com.slms.user.entity.Shelf;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ShelfRepository extends MongoRepository<Shelf, Long> {

    Optional<Shelf> findByCode(String code);
}
