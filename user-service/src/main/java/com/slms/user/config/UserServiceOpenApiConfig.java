package com.slms.user.config;

import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class UserServiceOpenApiConfig {

    @Bean
    public OpenApiCustomizer userServiceOpenApiCustomizer() {
        return openApi -> openApi
                .info(new Info()
                        .title("Horizon Library — User & Auth Service")
                        .description("""
                                Microservice for authentication (Google OAuth ID token, email/password, \
                                student registration), user management, payment slips, and shelf metadata.

                                Secure direct calls with header `X-API-Key`. Browser traffic should use \
                                the API Gateway (`:8080`), which validates JWT and injects the API key.
                                """)
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Horizon Library — User & Auth")
                                .email("ishanindrajith512@gmail.com"))
                        .license(new License().name("Academic / Coursework")))
                .servers(List.of(
                        new Server().url("http://localhost:8081").description("User service (direct)"),
                        new Server().url("http://localhost:8080").description("API Gateway")));
    }
}
