package com.slms.common.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Swagger UI's default initializer still ships the Petstore {@code url}. Opening
 * {@code /swagger-ui/index.html} without query params then fails to load this
 * service's OpenAPI spec. Send the browser to the springdoc config URL instead.
 * Documented {@code /swagger-ui.html} is unchanged.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
public class SwaggerUiIndexRedirectFilter extends OncePerRequestFilter {

    private static final String INDEX_PATH = "/swagger-ui/index.html";
    private static final String INDEX_WITH_SPEC =
            "/swagger-ui/index.html?configUrl=/v3/api-docs/swagger-config&url=/v3/api-docs";

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return path == null
                || !INDEX_PATH.equals(path)
                || StringUtils.hasText(request.getQueryString());
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        response.sendRedirect(INDEX_WITH_SPEC);
    }
}
