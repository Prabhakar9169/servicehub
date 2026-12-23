

import type { ProfileBusiness } from "../types/userProfile";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  platformRole: "USER" | "ADMIN";
  isActive: boolean;
  isEmailVerified: boolean;
  businesses?: ProfileBusiness[];
}



export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface SignupResponse {
  message: string;
  userId: string;
  email: string;
}

export interface VerifySignupOtpPayload {
  userId: string;
  otp: string;
}

export interface ResendSignupOtpPayload {
  userId: string;
}

export interface ResendSignupOtpResponse {
  message: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: AuthUser;
  businesses?: ProfileBusiness[];
  accessToken: string;
  message?: string;
}

export interface RefreshResponse {
  accessToken: string;
}

export interface LogoutResponse {
  message: string;
}
