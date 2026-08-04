package com.slms.user.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.slms.common.dto.ApiResponse;
import com.slms.common.enums.UserRole;
import com.slms.common.security.SecurityConstants;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Set;

/**
 * Soft librarian guard: when the gateway forwards {@code X-User-Role}, mutating
 * user/shelf APIs require {@code LIBRARIAN}. If the header is absent (Swagger
 * direct / tooling with API key only), the request is allowed.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 30)
public class LibrarianRoleGuardFilter extends OncePerRequestFilter {

    private static final Set<String> GUARDED_PREFIXES = Set.of("/api/users", "/api/shelves");

    private final ObjectMapper objectMapper;

    public LibrarianRoleGuardFilter(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String method = request.getMethod();
        if (HttpMethod.GET.matches(method) || HttpMethod.HEAD.matches(method) || HttpMethod.OPTIONS.matches(method)) {
            return true;
        }
        String path = request.getRequestURI();
        if (path == null) {
            return true;
        }
        return GUARDED_PREFIXES.stream().noneMatch(prefix -> path.equals(prefix) || path.startsWith(prefix + "/"));
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String role = request.getHeader(SecurityConstants.USER_ROLE_HEADER);
        if (!StringUtils.hasText(role) || UserRole.LIBRARIAN.name().equals(role)) {
            filterChain.doFilter(request, response);
            return;
        }

        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(
                response.getWriter(),
                ApiResponse.error("Librarian role required for this operation"));
    }
}
