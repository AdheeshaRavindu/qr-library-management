package com.slms.user.entity;

import com.slms.common.enums.ApprovalStatus;
import com.slms.common.enums.UserRole;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "users")
@Getter
@Setter
public class User {

    @Id
    private Long id;

    @Indexed(unique = true, sparse = true)
    private String googleId;

    private String fullName;

    @Indexed(unique = true)
    private String email;

    private String phone;

    private String passwordHash;

    private Integer age;

    private String school;

    private String paymentSlipPath;

    private ApprovalStatus approvalStatus = ApprovalStatus.PENDING;

    private UserRole role;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
