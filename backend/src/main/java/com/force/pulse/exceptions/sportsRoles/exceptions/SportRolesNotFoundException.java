package com.force.pulse.exceptions.sportsRoles.exceptions;

public class SportRolesNotFoundException extends RuntimeException {

    public SportRolesNotFoundException(String message) {
        super(message);
    }

    public SportRolesNotFoundException() {
        super("Selected Roles for the sport is not listed pls select from available options");
    }
}
