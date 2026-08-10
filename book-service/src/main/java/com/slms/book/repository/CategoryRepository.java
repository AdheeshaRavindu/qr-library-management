package com.slms.book.repository;

import com.slms.book.entity.Category;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface CategoryRepository extends MongoRepository<Category, Long> {

    Optional<Category> findByNameIgnoreCase(String name);
}
