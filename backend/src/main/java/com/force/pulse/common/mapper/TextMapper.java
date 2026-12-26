package com.force.pulse.common.mapper;

import org.mapstruct.Named;

/** Text clean-up for mappers: add it to {@code uses} and pick a method with {@code qualifiedByName}. */
public final class TextMapper {

    private TextMapper() {
    }

    @Named("trim")
    public static String trim(String value) {
        return value == null ? null : value.trim();
    }

    /** For optional text that is saved as null when left out. */
    @Named("trimToNull")
    public static String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    /** For optional text that is saved as empty text when left out. */
    @Named("trimToEmpty")
    public static String trimToEmpty(String value) {
        return value == null ? "" : value.trim();
    }
}
