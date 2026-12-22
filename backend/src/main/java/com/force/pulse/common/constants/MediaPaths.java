package com.force.pulse.common.constants;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "media")
public record MediaPaths(
        String tournamentBannerPath,

        String teamBannerPath,

        String uploadDir) {
}
