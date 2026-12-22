package com.force.pulse.teams.service;

/** Compares phone numbers: profiles store them with or without +91, spaces and dashes. */
public final class PhoneNumbers {

    private PhoneNumbers() {
    }

    /** Null when there is no full number. */
    public static String lastTenDigits(String phone) {
        if (phone == null)
            return null;
        String digits = phone.replaceAll("\\D", "");
        return digits.length() < 10 ? null : digits.substring(digits.length() - 10);
    }
}
