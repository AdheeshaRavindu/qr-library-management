package com.slms.gateway.filter;

import com.slms.common.security.SecurityConstants;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Injects the shared microservice API key on all proxied requests so browsers
 * only need JWT at the gateway, while direct service ports still require X-API-Key.
 */
@Component
public class ApiKeyInjectionFilter implements GlobalFilter, Ordered {

    private final String apiKey;

    public ApiKeyInjectionFilter(@Value("${slms.api-key}") String apiKey) {
        this.apiKey = apiKey;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest mutated = exchange.getRequest().mutate()
                .headers(headers -> {
                    headers.remove(SecurityConstants.API_KEY_HEADER);
                    headers.add(SecurityConstants.API_KEY_HEADER, apiKey);
                })
                .build();
        return chain.filter(exchange.mutate().request(mutated).build());
    }

    @Override
    public int getOrder() {
        return -90;
    }
}
