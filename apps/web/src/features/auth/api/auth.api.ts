
import { api } from "@/lib/api/axios";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

import type {
  AuthResponse,
  AuthUser,
  LoginPayload,
  LogoutResponse,
  SignupPayload,
  SignupResponse,
  VerifySignupOtpPayload,
  ResendSignupOtpPayload,
  ResendSignupOtpResponse,
} from "../types/auth.types";
import type { Profile } from "../types/userProfile";

export const authApi = {
  signup: async (payload: SignupPayload): Promise<SignupResponse> => {
    const response = await api.post<SignupResponse>(
      API_ENDPOINTS.AUTH.SIGNUP,
      payload,
    );

    return response.data;
  },

  verifySignupOtp: async (
    payload: VerifySignupOtpPayload,
  ): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
      API_ENDPOINTS.AUTH.VERIFY_SIGNUP_OTP,
      payload,
    );

    return response.data;
  },

  resendSignupOtp: async (
    payload: ResendSignupOtpPayload,
  ): Promise<ResendSignupOtpResponse> => {
    const response = await api.post<ResendSignupOtpResponse>(
      API_ENDPOINTS.AUTH.RESEND_SIGNUP_OTP,
      payload,
    );

    return response.data;
  },

  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      payload,
    );

    return response.data;
  },

  getCurrentUser: async (): Promise<Profile> => {
    const response = await api.get<Profile>(
      API_ENDPOINTS.AUTH.PROFILE,
    );

    return response.data;
  },

  logout: async (): Promise<LogoutResponse> => {
    const response = await api.post<LogoutResponse>(
      API_ENDPOINTS.AUTH.LOGOUT,
    );

    return response.data;
  },
};
