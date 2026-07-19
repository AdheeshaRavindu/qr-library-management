package com.slms.user.service;

import com.slms.common.exception.BusinessException;
import com.slms.common.exception.ResourceNotFoundException;
import com.slms.user.dto.ShelfRequest;
import com.slms.user.dto.ShelfResponse;
import com.slms.user.entity.Shelf;
import com.slms.user.repository.ShelfRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ShelfService {

    private final ShelfRepository shelfRepository;

    public ShelfService(ShelfRepository shelfRepository) {
        this.shelfRepository = shelfRepository;
    }

    @Transactional(readOnly = true)
    public List<ShelfResponse> getAll() {
        return shelfRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ShelfResponse getById(Long id) {
        return toResponse(findShelf(id));
    }

    @Transactional
    public ShelfResponse create(ShelfRequest request) {
        if (shelfRepository.findByCode(request.code()).isPresent()) {
            throw new BusinessException("Shelf code already exists");
        }
        Shelf shelf = new Shelf();
        applyRequest(shelf, request);
        return toResponse(shelfRepository.save(shelf));
    }

    @Transactional
    public ShelfResponse update(Long id, ShelfRequest request) {
        Shelf shelf = findShelf(id);
        shelfRepository.findByCode(request.code())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BusinessException("Shelf code already exists");
                });
        applyRequest(shelf, request);
        return toResponse(shelfRepository.save(shelf));
    }

    @Transactional
    public void delete(Long id) {
        if (!shelfRepository.existsById(id)) {
            throw new ResourceNotFoundException("Shelf not found: " + id);
        }
        shelfRepository.deleteById(id);
    }

    private Shelf findShelf(Long id) {
        return shelfRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shelf not found: " + id));
    }

    private void applyRequest(Shelf shelf, ShelfRequest request) {
        shelf.setCode(request.code());
        shelf.setFloor(request.floor());
        shelf.setSection(request.section());
        shelf.setCapacity(request.capacity());
        shelf.setDescription(request.description());
    }

    private ShelfResponse toResponse(Shelf shelf) {
        return new ShelfResponse(
                shelf.getId(),
                shelf.getCode(),
                shelf.getFloor(),
                shelf.getSection(),
                shelf.getCapacity(),
                shelf.getDescription(),
                shelf.getCreatedAt()
        );
    }
}
