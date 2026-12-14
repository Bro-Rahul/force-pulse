import "next-auth";
import "next-auth/jwt";
import type { DefaultSession } from "next-auth";
import { LoginResponseType } from "@/types/auth/LoginResponseType";

declare module "next-auth" {
    interface User extends LoginResponseType { }

    interface Session {
        user: LoginResponseType & DefaultSession['user']
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        user: LoginResponseType;
    }
}