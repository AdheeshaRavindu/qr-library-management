package com.slms.book.service;

import com.slms.book.dto.BookTitleRequest;
import com.slms.book.dto.BookTitleResponse;
import com.slms.book.entity.BookTitle;
import com.slms.book.entity.Category;
import com.slms.book.repository.BookCopyRepository;
import com.slms.book.repository.BookTitleRepository;
import com.slms.common.enums.BookCopyStatus;
import com.slms.common.exception.BusinessException;
import com.slms.common.exception.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookTitleService {

    private final BookTitleRepository bookTitleRepository;
    private final BookCopyRepository bookCopyRepository;
    private final CategoryService categoryService;

    public BookTitleService(
            BookTitleRepository bookTitleRepository,
            BookCopyRepository bookCopyRepository,
            CategoryService categoryService) {
        this.bookTitleRepository = bookTitleRepository;
        this.bookCopyRepository = bookCopyRepository;
        this.categoryService = categoryService;
    }

    @Transactional(readOnly = true)
    public Page<BookTitleResponse> search(
            String title,
            String author,
            String isbn,
            Long categoryId,
            String language,
            Pageable pageable) {
        return bookTitleRepository.search(title, author, isbn, categoryId, language, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public BookTitleResponse getById(Long id) {
        return toResponse(findTitle(id));
    }

    @Transactional
    public BookTitleResponse create(BookTitleRequest request) {
        if (bookTitleRepository.existsByIsbn(request.isbn())) {
            throw new BusinessException("A book with this ISBN already exists");
        }
        BookTitle title = new BookTitle();
        applyRequest(title, request);
        return toResponse(bookTitleRepository.save(title));
    }

    @Transactional
    public BookTitleResponse update(Long id, BookTitleRequest request) {
        BookTitle title = findTitle(id);
        if (!title.getIsbn().equals(request.isbn()) && bookTitleRepository.existsByIsbn(request.isbn())) {
            throw new BusinessException("A book with this ISBN already exists");
        }
        applyRequest(title, request);
        return toResponse(bookTitleRepository.save(title));
    }

    @Transactional
    public void delete(Long id) {
        if (!bookTitleRepository.existsById(id)) {
            throw new ResourceNotFoundException("Book title not found: " + id);
        }
        if (!bookCopyRepository.findByTitleId(id).isEmpty()) {
            throw new BusinessException(
                    "Cannot delete this title while copies still exist. Delete all copies first.");
        }
        bookTitleRepository.deleteById(id);
    }

    BookTitle findTitle(Long id) {
        return bookTitleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book title not found: " + id));
    }

    private void applyRequest(BookTitle title, BookTitleRequest request) {
        title.setIsbn(request.isbn());
        title.setTitle(request.title());
        title.setAuthor(request.author());
        title.setPublisher(request.publisher());
        title.setEdition(request.edition());
        title.setLanguage(request.language());
        title.setDescription(request.description());
        if (request.categoryId() != null) {
            Category category = categoryService.findCategory(request.categoryId());
            title.setCategory(category);
        } else {
            title.setCategory(null);
        }
    }

    private BookTitleResponse toResponse(BookTitle title) {
        long totalCopies = bookCopyRepository.findByTitleId(title.getId()).size();
        long availableCopies = bookCopyRepository.countByTitleIdAndStatus(title.getId(), BookCopyStatus.AVAILABLE);
        return new BookTitleResponse(
                title.getId(),
                title.getIsbn(),
                title.getTitle(),
                title.getAuthor(),
                title.getPublisher(),
                title.getEdition(),
                title.getLanguage(),
                title.getDescription(),
                title.getCategory() != null ? title.getCategory().getId() : null,
                title.getCategory() != null ? title.getCategory().getName() : null,
                availableCopies,
                totalCopies,
                title.getCreatedAt()
        );
    }
}
