package com.force.pulse.common.constants;

public final class ApiRoutes {

    private ApiRoutes() {
    }

    public static final String TOURNAMENTS = "/tournaments";
    public static final String ORGANISER_TOURNAMENT = "/organize/tournaments";

    public static final String TEAMS = "/teams";

    public static final String USER_PROFILE = "/user/profile";
    public static final String AUTH_LOGIN = "/auth/login";
    public static final String AUTH_ONBOARDING = "/auth/onboarding";

    public static final String ADMIN_SPORTS_ROLES = "/admin/sports-roles";
    public static final String SPORTS_ROLES = "/sports-roles";

    public static final String TOURNAMENT_DETAILS = "/{tournamentId}";

}