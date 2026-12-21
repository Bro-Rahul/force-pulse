package com.force.pulse.common.config;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.concurrent.TimeUnit;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Serves uploaded media (tournament / team banners) straight from the upload
 * root ({@code media.file.upload-dir}).
 *
 * The DB stores paths relative to that root, e.g. "tournament/uuid.png", so a
 * file is reachable at {@code <context-path>/media/<stored path>}, e.g.
 * {@code /v1/api/media/tournament/uuid.png}.
 */
@Configuration
public class MediaConfig implements WebMvcConfigurer {

    public static final String MEDIA_URL_PREFIX = "/media/";

    private final Path uploadRoot;

    public MediaConfig(@Value("${media.file.upload-dir}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Trailing "/" is required, otherwise the last folder is treated as a file.
        String location = uploadRoot.toUri().toString();
        if (!location.endsWith("/")) {
            location += "/";
        }

        // Banner names are random UUIDs and a new upload gets a new name,
        // so the files never change and can be cached for a long time.
        registry.addResourceHandler(MEDIA_URL_PREFIX + "**")
                .addResourceLocations(location)
                .setCacheControl(CacheControl.maxAge(30, TimeUnit.DAYS).cachePublic());
    }
}
