import { LoginResponseType } from "@/common/types/LoginResponseType";
import { api } from "./api";

export const googleLogin = async (googleIdToken: string): Promise<LoginResponseType> => {
    try {
        const response = await api.post<LoginResponseType>("/auth/login", {
            googleIdToken
        });

        return response;
    } catch (err) {
        throw err;
    }
}