package com.force.pulse.common.constants;

import org.springframework.boot.context.properties.ConfigurationProperties;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@ConfigurationProperties(prefix = "auth")
@AllArgsConstructor
@Data
public class AuthConfigSetting {

    private final JWTConfig jwt;
    private final GoogleClientId google;

    @AllArgsConstructor
    @NoArgsConstructor
    @Data
    public static class JWTConfig {

        private String secretKey;

        private Long expiration;
    }

    @AllArgsConstructor
    @NoArgsConstructor
    @Data
    public static class GoogleClientId {

        private String clientId;
    }

}
