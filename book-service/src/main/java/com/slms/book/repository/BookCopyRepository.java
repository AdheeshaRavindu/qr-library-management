package com.slms.book.repository;

import com.slms.book.entity.BookCopy;
import com.slms.common.enums.BookCopyStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface BookCopyRepository extends MongoRepository<BookCopy, Long> {

    List<BookCopy> findByTitleId(Long titleId);

    Optional<BookCopy> findByQrToken(String qrToken);

    long countByTitleIdAndStatus(Long titleId, BookCopyStatus status);
}
