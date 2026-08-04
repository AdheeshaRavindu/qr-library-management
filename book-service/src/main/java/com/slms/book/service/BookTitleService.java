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
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;

@Service
public class BookTitleService {

    private final BookTitleRepository bookTitleRepository;
    private final BookCopyRepository bookCopyRepository;
    private final CategoryService categoryService;
    private final CoverImageStorage coverImageStorage;

    public BookTitleService(
            BookTitleRepository bookTitleRepository,
            BookCopyRepository bookCopyRepository,
            CategoryService categoryService,
            CoverImageStorage coverImageStorage) {
        this.bookTitleRepository = bookTitleRepository;
        this.bookCopyRepository = bookCopyRepository;
        this.categoryService = categoryService;
        this.coverImageStorage = coverImageStorage;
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
    public BookTitleResponse uploadCover(Long id, MultipartFile cover) {
        BookTitle title = findTitle(id);
        String previous = title.getCoverImagePath();
        String stored = coverImageStorage.store(cover);
        title.setCoverImagePath(stored);
        BookTitleResponse response = toResponse(bookTitleRepository.save(title));
        coverImageStorage.deleteIfPresent(previous);
        return response;
    }

    @Transactional(readOnly = true)
    public CoverFile getCover(Long id) {
        BookTitle title = findTitle(id);
        if (title.getCoverImagePath() == null || title.getCoverImagePath().isBlank()) {
            throw new ResourceNotFoundException("No cover image for this title");
        }
        Path path = coverImageStorage.resolve(title.getCoverImagePath());
        try {
            Resource resource = new UrlResource(path.toUri());
            String filename = path.getFileName().toString().toLowerCase();
            MediaType mediaType = filename.endsWith(".png") ? MediaType.IMAGE_PNG : MediaType.IMAGE_JPEG;
            return new CoverFile(resource, mediaType, path.getFileName().toString());
        } catch (ResourceNotFoundException | BusinessException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BusinessException("Unable to open cover image");
        }
    }

    @Transactional
    public void delete(Long id) {
        BookTitle title = bookTitleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book title not found: " + id));
        if (!bookCopyRepository.findByTitleId(id).isEmpty()) {
            throw new BusinessException(
                    "Cannot delete this title while copies still exist. Delete all copies first.");
        }
        String coverPath = title.getCoverImagePath();
        bookTitleRepository.delete(title);
        coverImageStorage.deleteIfPresent(coverPath);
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
        boolean hasCover = title.getCoverImagePath() != null && !title.getCoverImagePath().isBlank();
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
                hasCover,
                title.getCreatedAt()
        );
    }

    public record CoverFile(Resource resource, MediaType mediaType, String filename) {
    }
}
