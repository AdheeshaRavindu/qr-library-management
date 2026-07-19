package com.slms.user.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Hibernate ddl-auto=update does not reliably drop NOT NULL on existing MySQL columns.
 * Password-registered students need nullable google_id.
 */
@Component
@Order(1)
public class SchemaCompatibilityFixer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SchemaCompatibilityFixer.class);

    private final JdbcTemplate jdbcTemplate;

    public SchemaCompatibilityFixer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        try {
            jdbcTemplate.execute("ALTER TABLE users MODIFY google_id VARCHAR(255) NULL");
            log.info("Ensured users.google_id is nullable");
        } catch (Exception ex) {
            log.warn("Could not alter users.google_id (may already be nullable): {}", ex.getMessage());
        }
    }
}
