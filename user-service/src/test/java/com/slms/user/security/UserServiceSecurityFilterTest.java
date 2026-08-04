package com.slms.user.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.slms.common.security.ApiKeyAuthFilter;
import com.slms.common.security.ApiKeyProperties;
import com.slms.common.security.SecurityConstants;
import com.slms.user.controller.ShelfController;
import com.slms.user.dto.ShelfRequest;
import com.slms.user.dto.ShelfResponse;
import com.slms.user.service.ShelfService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class UserServiceSecurityFilterTest {

    private static final String API_KEY = "test-user-service-api-key";

    @Mock
    private ShelfService shelfService;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        ApiKeyProperties properties = new ApiKeyProperties();
        properties.setApiKey(API_KEY);

        mockMvc = MockMvcBuilders
                .standaloneSetup(new ShelfController(shelfService), new PublicDocsStub())
                .addFilters(
                        new ApiKeyAuthFilter(properties, objectMapper),
                        new LibrarianRoleGuardFilter(objectMapper))
                .build();
    }

    @Test
    void shelvesWithoutApiKeyReturns401() throws Exception {
        mockMvc.perform(get("/api/shelves"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Missing or invalid API key"));
    }

    @Test
    void shelvesWithInvalidApiKeyReturns401() throws Exception {
        mockMvc.perform(get("/api/shelves").header(SecurityConstants.API_KEY_HEADER, "wrong-key"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shelvesWithValidApiKeyReturns200() throws Exception {
        when(shelfService.getAll()).thenReturn(List.of(
                new ShelfResponse(1L, "A1", 1, "Fiction", 20, "Main", Instant.parse("2024-01-01T00:00:00Z"))));

        mockMvc.perform(get("/api/shelves").header(SecurityConstants.API_KEY_HEADER, API_KEY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void healthWithoutApiKeyIsReachable() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void openApiDocsWithoutApiKeyAreReachable() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.openapi").value("3.0.0"));
    }

    @Test
    void mutateWithStudentRoleHeaderReturns403() throws Exception {
        mockMvc.perform(post("/api/shelves")
                        .header(SecurityConstants.API_KEY_HEADER, API_KEY)
                        .header(SecurityConstants.USER_ROLE_HEADER, "STUDENT")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"code":"B2","floor":2,"section":"Sci","capacity":10,"description":"Lab"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("Librarian role required for this operation"));
    }

    @Test
    void mutateWithLibrarianRoleHeaderSucceeds() throws Exception {
        when(shelfService.create(any(ShelfRequest.class))).thenReturn(
                new ShelfResponse(2L, "B2", 2, "Sci", 10, "Lab", Instant.parse("2024-01-02T00:00:00Z")));

        mockMvc.perform(post("/api/shelves")
                        .header(SecurityConstants.API_KEY_HEADER, API_KEY)
                        .header(SecurityConstants.USER_ROLE_HEADER, "LIBRARIAN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"code":"B2","floor":2,"section":"Sci","capacity":10,"description":"Lab"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void mutateWithoutRoleHeaderAllowedForDirectApiKeyCalls() throws Exception {
        when(shelfService.create(any(ShelfRequest.class))).thenReturn(
                new ShelfResponse(3L, "C3", 3, null, null, null, Instant.parse("2024-01-03T00:00:00Z")));

        mockMvc.perform(post("/api/shelves")
                        .header(SecurityConstants.API_KEY_HEADER, API_KEY)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"code":"C3","floor":3}
                                """))
                .andExpect(status().isCreated());
    }

    /**
     * Stubs public paths that ApiKeyAuthFilter bypasses (actuator / OpenAPI).
     */
    @RestController
    static class PublicDocsStub {
        @GetMapping("/actuator/health")
        public Map<String, String> health() {
            return Map.of("status", "UP");
        }

        @GetMapping("/v3/api-docs")
        public Map<String, String> apiDocs() {
            return Map.of("openapi", "3.0.0");
        }
    }
}
