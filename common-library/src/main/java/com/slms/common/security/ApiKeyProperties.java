package com.slms.common.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "slms")
public class ApiKeyProperties {

    /**
     * Shared service-to-service / direct-call API key (env: SLMS_API_KEY).
     */
    private String apiKey = "change-me-slms-api-key";

    public String getApiKey() {
        return apiKey;
    }

    public void setApiKey(String apiKey) {
        this.apiKey = apiKey;
    }
}
