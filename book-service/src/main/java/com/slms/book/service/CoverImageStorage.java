package com.slms.book.service;

import com.slms.common.exception.BusinessException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Set;
import java.util.UUID;

@Service
public class CoverImageStorage {

    private static final long MAX_BYTES = 5 * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png");

    private final Path root;

    public CoverImageStorage(@Value("${slms.uploads.dir:./uploads}") String uploadsDir) {
        this.root = Paths.get(uploadsDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.root);
        } catch (IOException ex) {
            throw new IllegalStateException("Cannot create uploads directory: " + this.root, ex);
        }
    }

    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Cover image file is required");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new BusinessException("Cover image must be 5MB or smaller");
        }
        String contentType = normalizeContentType(file.getContentType(), file.getOriginalFilename());
        if (!ALLOWED_TYPES.contains(contentType)) {
            throw new BusinessException("Cover image must be a JPEG or PNG file");
        }

        String extension = extensionFor(contentType, file.getOriginalFilename());
        String filename = UUID.randomUUID() + extension;
        Path destination = root.resolve(filename).normalize();
        if (!destination.startsWith(root)) {
            throw new BusinessException("Invalid cover image path");
        }
        try {
            file.transferTo(destination);
            return filename;
        } catch (IOException ex) {
            throw new BusinessException("Failed to store cover image");
        }
    }

    public Path resolve(String relativePath) {
        if (relativePath == null || relativePath.isBlank()) {
            throw new BusinessException("No cover image on file");
        }
        Path path = root.resolve(relativePath).normalize();
        if (!path.startsWith(root) || !Files.exists(path)) {
            throw new BusinessException("Cover image not found");
        }
        return path;
    }

    public void deleteIfPresent(String relativePath) {
        if (relativePath == null || relativePath.isBlank()) {
            return;
        }
        try {
            Path path = root.resolve(relativePath).normalize();
            if (path.startsWith(root) && Files.exists(path)) {
                Files.delete(path);
            }
        } catch (IOException ignored) {
            // Best-effort cleanup when deleting a title
        }
    }

    private String normalizeContentType(String contentType, String originalName) {
        if (contentType != null) {
            String normalized = contentType.toLowerCase().trim();
            if (ALLOWED_TYPES.contains(normalized)) {
                return normalized;
            }
            if (normalized.contains("png")) {
                return "image/png";
            }
            if (normalized.contains("jpeg") || normalized.contains("jpg")) {
                return "image/jpeg";
            }
        }
        if (originalName != null) {
            String lower = originalName.toLowerCase();
            if (lower.endsWith(".png")) {
                return "image/png";
            }
            if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
                return "image/jpeg";
            }
        }
        return contentType == null ? "" : contentType;
    }

    private String extensionFor(String contentType, String originalName) {
        if (originalName != null && originalName.contains(".")) {
            String ext = originalName.substring(originalName.lastIndexOf('.')).toLowerCase();
            if (ext.equals(".jpg") || ext.equals(".jpeg") || ext.equals(".png")) {
                return ext.equals(".jpeg") ? ".jpg" : ext;
            }
        }
        return "image/png".equals(contentType) ? ".png" : ".jpg";
    }
}
