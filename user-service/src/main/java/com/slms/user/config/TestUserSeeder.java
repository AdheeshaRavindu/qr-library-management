package com.slms.user.config;

import com.slms.common.enums.UserRole;
import com.slms.user.entity.User;
import com.slms.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class TestUserSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(TestUserSeeder.class);

    public static final String STUDENT1_EMAIL = "student1@test.local";
    public static final String STUDENT2_EMAIL = "student2@test.local";

    private final UserRepository userRepository;

    public TestUserSeeder(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        ensureStudent(STUDENT1_EMAIL, "Test Student One", "dev-google-student-1");
        ensureStudent(STUDENT2_EMAIL, "Test Student Two", "dev-google-student-2");
        log.info("Test students ready: {} , {}", STUDENT1_EMAIL, STUDENT2_EMAIL);
    }

    private void ensureStudent(String email, String fullName, String googleId) {
        if (userRepository.findByEmail(email).isPresent()) {
            return;
        }
        User user = new User();
        user.setEmail(email);
        user.setFullName(fullName);
        user.setGoogleId(googleId);
        user.setRole(UserRole.STUDENT);
        userRepository.save(user);
    }
}
