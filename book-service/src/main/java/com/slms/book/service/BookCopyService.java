package com.slms.book.service;

import com.slms.book.dto.BookCopyRequest;
import com.slms.book.dto.BookCopyResponse;
import com.slms.book.dto.CopyStatusUpdateRequest;
import com.slms.book.entity.BookCopy;
import com.slms.book.entity.BookTitle;
import com.slms.book.repository.BookCopyRepository;
import com.slms.common.enums.BookCopyStatus;
import com.slms.common.exception.BusinessException;
import com.slms.common.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class BookCopyService {

    private final BookCopyRepository bookCopyRepository;
    private final BookTitleService bookTitleService;

    public BookCopyService(BookCopyRepository bookCopyRepository, BookTitleService bookTitleService) {
        this.bookCopyRepository = bookCopyRepository;
        this.bookTitleService = bookTitleService;
    }

    public List<BookCopyResponse> getByTitleId(Long titleId) {
        bookTitleService.getById(titleId);
        return bookCopyRepository.findByTitleId(titleId).stream().map(this::toResponse).toList();
    }

    public BookCopyResponse getById(Long copyId) {
        return toResponse(findCopy(copyId));
    }

    public BookCopyResponse scanByQrToken(String qrToken) {
        BookCopy copy = bookCopyRepository.findByQrToken(qrToken)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No copy found for this QR token. Check the label or rescan."));
        return toResponse(copy);
    }

    public BookCopyResponse createCopy(Long titleId, BookCopyRequest request) {
        BookTitle title = bookTitleService.findTitle(titleId);

        if (request.shelfId() == null || request.shelfCode() == null || request.shelfCode().isBlank()) {
            throw new BusinessException("Shelf is required when adding a copy");
        }

        String token = "COPY-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();

        BookCopy copy = new BookCopy();
        copy.setTitleId(title.getId());
        copy.setShelfId(request.shelfId());
        copy.setShelfCode(request.shelfCode().trim());
        copy.setStatus(request.status() != null ? request.status() : BookCopyStatus.AVAILABLE);
        copy.setCopyCode(token);
        copy.setQrToken(token);

        return toResponse(bookCopyRepository.save(copy));
    }

    public BookCopyResponse updateStatus(Long copyId, CopyStatusUpdateRequest request) {
        BookCopy copy = findCopy(copyId);
        copy.setStatus(request.status());
        return toResponse(bookCopyRepository.save(copy));
    }

    public void deleteCopy(Long copyId) {
        BookCopy copy = findCopy(copyId);
        if (copy.getStatus() == BookCopyStatus.BORROWED) {
            throw new BusinessException("Cannot delete a borrowed copy. Return it first, then delete.");
        }
        bookCopyRepository.delete(copy);
    }

    BookCopy findCopy(Long copyId) {
        return bookCopyRepository.findById(copyId)
                .orElseThrow(() -> new ResourceNotFoundException("Book copy not found: " + copyId));
    }

    private BookCopyResponse toResponse(BookCopy copy) {
        BookTitle title = bookTitleService.findTitle(copy.getTitleId());
        return new BookCopyResponse(
                copy.getId(),
                copy.getCopyCode(),
                copy.getQrToken(),
                title.getId(),
                title.getTitle(),
                title.getAuthor(),
                title.getIsbn(),
                copy.getShelfId(),
                copy.getShelfCode(),
                copy.getStatus(),
                copy.getCreatedAt()
        );
    }
}
