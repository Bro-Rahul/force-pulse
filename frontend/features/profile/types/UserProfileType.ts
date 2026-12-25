import { UserRoleType } from "@/common/types/UserRoleTypes";

/** `GET /user/profile` (backend dto/profile/UserProfileDTO.java). Fields the player never filled come back null. */
export type UserProfileType = {
    accountDetails: {
        username: string | null;
        gender: string | null;
        email: string | null;
        userRole: UserRoleType | null;
        phoneNumber: string | null;
    } | null;
    locationDetail: {
        city: string | null;
        state: string | null;
        pinCode: string | null;
    } | null;
    guardianContact: string | null;
};

/** `PATCH /user/profile` (EditUserProfileRequest.java). Omitted fields stay unchanged; locationDetail must be complete. */
export type EditUserProfileRequestType = {
    username?: string;
    phoneNumber?: string;
    guardianContact?: string;
    locationDetail?: {
        city: string;
        state: string;
        pincode: string;
    };
};
