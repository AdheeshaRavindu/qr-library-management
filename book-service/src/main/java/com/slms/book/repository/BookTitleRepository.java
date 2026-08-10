package com.slms.book.repository;

import com.slms.book.entity.BookTitle;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface BookTitleRepository extends MongoRepository<BookTitle, Long> {

    boolean existsByIsbn(String isbn);
}
