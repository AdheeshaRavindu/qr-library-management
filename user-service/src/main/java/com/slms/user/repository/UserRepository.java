package com.slms.user.repository;

import com.slms.common.enums.ApprovalStatus;
import com.slms.common.enums.UserRole;
import com.slms.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface UserRepository extends MongoRepository<User, Long> {

    Optional<User> findByGoogleId(String googleId);

    Optional<User> findByEmail(String email);

    Page<User> findByRole(UserRole role, Pageable pageable);

    Page<User> findByApprovalStatus(ApprovalStatus approvalStatus, Pageable pageable);

    Page<User> findByRoleAndApprovalStatus(UserRole role, ApprovalStatus approvalStatus, Pageable pageable);
}
