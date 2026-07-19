package com.slms.book.repository;

import com.slms.book.entity.BookTitle;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookTitleRepository extends JpaRepository<BookTitle, Long> {

    boolean existsByIsbn(String isbn);

    @Query("""
            SELECT t FROM BookTitle t
            WHERE (:title IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', :title, '%')))
              AND (:author IS NULL OR LOWER(t.author) LIKE LOWER(CONCAT('%', :author, '%')))
              AND (:isbn IS NULL OR t.isbn = :isbn)
              AND (:categoryId IS NULL OR t.category.id = :categoryId)
              AND (:language IS NULL OR LOWER(t.language) = LOWER(:language))
            """)
    Page<BookTitle> search(
            @Param("title") String title,
            @Param("author") String author,
            @Param("isbn") String isbn,
            @Param("categoryId") Long categoryId,
            @Param("language") String language,
            Pageable pageable);
}
