package com.slms.user.service;

import com.slms.common.enums.ApprovalStatus;
import com.slms.common.enums.UserRole;
import com.slms.common.exception.BusinessException;
import com.slms.common.exception.ResourceNotFoundException;
import com.slms.user.dto.UserRequest;
import com.slms.user.dto.UserResponse;
import com.slms.user.entity.User;
import com.slms.user.repository.UserRepository;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.file.Path;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PaymentSlipStorage paymentSlipStorage;

    public UserService(UserRepository userRepository, PaymentSlipStorage paymentSlipStorage) {
        this.userRepository = userRepository;
        this.paymentSlipStorage = paymentSlipStorage;
    }

    @Transactional(readOnly = true)
    public Page<UserResponse> getUsers(UserRole role, ApprovalStatus approvalStatus, Pageable pageable) {
        Page<User> users;
        if (role != null && approvalStatus != null) {
            users = userRepository.findByRoleAndApprovalStatus(role, approvalStatus, pageable);
        } else if (role != null) {
            users = userRepository.findByRole(role, pageable);
        } else if (approvalStatus != null) {
            users = userRepository.findByApprovalStatus(approvalStatus, pageable);
        } else {
            users = userRepository.findAll(pageable);
        }
        return users.map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public UserResponse getUser(Long id) {
        return toResponse(findUser(id));
    }

    @Transactional(readOnly = true)
    public UserResponse getUserInternal(Long id) {
        return getUser(id);
    }

    @Transactional
    public UserResponse createUser(UserRequest request) {
        if (userRepository.findByEmail(request.email().toLowerCase()).isPresent()) {
            throw new BusinessException("Email already registered");
        }
        if (request.googleId() != null && !request.googleId().isBlank()
                && userRepository.findByGoogleId(request.googleId()).isPresent()) {
            throw new BusinessException("Google ID already registered");
        }

        User user = new User();
        user.setGoogleId(request.googleId());
        user.setFullName(request.fullName());
        user.setEmail(request.email().toLowerCase());
        user.setPhone(request.phone());
        user.setRole(request.role());
        user.setApprovalStatus(request.role() == UserRole.LIBRARIAN
                ? ApprovalStatus.APPROVED
                : ApprovalStatus.PENDING);
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUser(Long id, UserRequest request) {
        User user = findUser(id);
        user.setFullName(request.fullName());
        user.setPhone(request.phone());
        user.setRole(request.role());
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateApproval(Long id, ApprovalStatus status) {
        if (status != ApprovalStatus.APPROVED && status != ApprovalStatus.REJECTED) {
            throw new BusinessException("Approval status must be APPROVED or REJECTED");
        }
        User user = findUser(id);
        if (user.getRole() != UserRole.STUDENT) {
            throw new BusinessException("Only student registrations can be approved or rejected");
        }
        user.setApprovalStatus(status);
        return toResponse(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public SlipFile getPaymentSlip(Long id) {
        User user = findUser(id);
        Path path = paymentSlipStorage.resolve(user.getPaymentSlipPath());
        try {
            Resource resource = new UrlResource(path.toUri());
            String filename = path.getFileName().toString().toLowerCase();
            MediaType mediaType = filename.endsWith(".pdf")
                    ? MediaType.APPLICATION_PDF
                    : filename.endsWith(".png")
                    ? MediaType.IMAGE_PNG
                    : MediaType.IMAGE_JPEG;
            return new SlipFile(resource, mediaType, path.getFileName().toString());
        } catch (Exception ex) {
            throw new BusinessException("Unable to open payment slip");
        }
    }

    @Transactional
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("User not found: " + id);
        }
        userRepository.deleteById(id);
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getGoogleId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getAge(),
                user.getSchool(),
                user.getApprovalStatus(),
                user.getPaymentSlipPath() != null && !user.getPaymentSlipPath().isBlank(),
                user.getRole(),
                user.getCreatedAt()
        );
    }

    public record SlipFile(Resource resource, MediaType mediaType, String filename) {
    }
}
