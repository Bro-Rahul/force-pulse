package com.force.pulse.teams.service;

import java.security.SecureRandom;
import java.util.Locale;

/** Makes the short code players type to join a team. */
public final class TeamCodes {

    /** Without 0, O, 1, I and L, which are easy to mix up. */
    private static final String CHARACTERS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
    private static final int LENGTH = 8;
    private static final SecureRandom RANDOM = new SecureRandom();

    private TeamCodes() {
    }

    /** People may type it in lower case or paste it with spaces. */
    public static String normalise(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }

    public static String random() {
        StringBuilder code = new StringBuilder(LENGTH);
        for (int i = 0; i < LENGTH; i++)
            code.append(CHARACTERS.charAt(RANDOM.nextInt(CHARACTERS.length())));
        return code.toString();
    }
}
