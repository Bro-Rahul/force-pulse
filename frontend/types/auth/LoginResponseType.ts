import { UserRoleType } from "../user/UserRoleTypes";

export type LoginResponseType = {
    id: number,
    username: string,
    email: string,
    avatarUrl: string,

    profileCreated: boolean,

    userRole: UserRoleType

    token: string;
}