package com.force.pulse.common.validation;

/** Phone numbers are stored as ten digits, so the same number typed with +91, spaces or dashes is still the same. */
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

    /** Ten digits, or an error for the user when there is no full number. */
    public static String require(String phone) {
        String digits = lastTenDigits(phone);
        if (digits == null)
            throw new IllegalArgumentException("Enter a valid mobile number");
        return digits;
    }
}
