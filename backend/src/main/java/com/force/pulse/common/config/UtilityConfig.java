package com.force.pulse.common.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.github.slugify.Slugify;

@Configuration
public class UtilityConfig {

    @Bean
    public Slugify getSlugify() {
        return Slugify
                .builder()
                .lowerCase(true)
                .build();
    }
}
