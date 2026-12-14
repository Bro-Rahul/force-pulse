/** Body for POST /auth/onboarding (backend dto/auth/RegisterOnBoardingRequest.java). */
export type OnboardingRequestType = {
    personalDetail: {
        username: string;
        /** ISO date, e.g. "2001-04-23". */
        dateOfBirth: string;
        gender: string;
    };
    locationDetail: {
        city: string;
        state: string;
        pincode: string;
        phoneNumber: string;
        /** Only for players under 18. */
        guardianContact?: string;
    };
    /** Ids of the picked sports and every picked role / sub-role. */
    playerSportsRolesIds: number[];
};
