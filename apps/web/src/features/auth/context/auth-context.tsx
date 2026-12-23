
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useQueryClient } from "@tanstack/react-query";

import { tokenStore } from "@/lib/api/token-store";
import { restoreSession } from "@/lib/api/axios";

import { useLogin } from "../hooks/use-login";
import { useSignup } from "../hooks/use-signup";
import { useLogout } from "../hooks/use-logout";
import { useCurrentUser } from "../hooks/use-current-user";
import { useVerifySignupOtp } from "../hooks/use-verify-signup-otp";

import type {
  AuthUser,
  LoginPayload,
  SignupPayload,
  SignupResponse,
  VerifySignupOtpPayload,
} from "../types/auth.types";

import type { ReactNode } from "react";

const CURRENT_USER_QUERY_KEY = ["auth", "current-user"] as const;

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  signup: (payload: SignupPayload) => Promise<SignupResponse>;
  verifySignupOtp: (
    payload: VerifySignupOtpPayload,
  ) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const queryClient = useQueryClient();

  const [isSessionReady, setIsSessionReady] = useState(false);
  const [isRestoringSession, setIsRestoringSession] = useState(true);

  // Authentication mutations
  const { mutateAsync: loginAsync } = useLogin();
  const { mutateAsync: signupAsync } = useSignup();
  const { mutateAsync: logoutAsync } = useLogout();
  const { mutateAsync: verifySignupOtpAsync } = useVerifySignupOtp();

  // Fetch current user after session is ready
  const currentUserQuery = useCurrentUser(isSessionReady);

  const user = currentUserQuery.data ?? null;
  const isAuthenticated = !!user;

  const isLoading =
    isRestoringSession ||
    (isSessionReady && currentUserQuery.isLoading);

  // Restore session when application loads
  useEffect(() => {
    let isMounted = true;

    const restore = async () => {
      try {
        const accessToken = await restoreSession();

        if (!isMounted) return;

        tokenStore.setAccessToken(accessToken);
        setIsSessionReady(true);
      } catch {
        tokenStore.clearAccessToken();

        if (isMounted) {
          setIsSessionReady(false);
        }
      } finally {
        if (isMounted) {
          setIsRestoringSession(false);
        }
      }
    };

    restore();

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle expired session from Axios interceptor
  useEffect(() => {
    const handleSessionExpired = () => {
      tokenStore.clearAccessToken();
      setIsSessionReady(false);

      queryClient.removeQueries({
        queryKey: CURRENT_USER_QUERY_KEY,
        exact: true,
      });
    };

    window.addEventListener(
      "auth:session-expired",
      handleSessionExpired,
    );

    return () => {
      window.removeEventListener(
        "auth:session-expired",
        handleSessionExpired,
      );
    };
  }, [queryClient]);

  // Login
 const login = useCallback(
  async (payload: LoginPayload): Promise<AuthUser> => {
    const response = await loginAsync(payload);

    tokenStore.setAccessToken(response.accessToken);

    const currentUser: AuthUser = {
      ...response.user,
      businesses: response.businesses,
    };

    queryClient.setQueryData(CURRENT_USER_QUERY_KEY, currentUser);

    setIsSessionReady(true);

    return currentUser;
  },
  [loginAsync, queryClient],
);

  // Signup - only create account and send OTP
  const signup = useCallback(
    async (payload: SignupPayload): Promise<SignupResponse> => {
      const response = await signupAsync(payload);

      return response;
    },
    [signupAsync],
  );

  // Verify signup OTP - establish authenticated session
  const verifySignupOtp = useCallback(
    async (
      payload: VerifySignupOtpPayload,
    ): Promise<AuthUser> => {
      const response = await verifySignupOtpAsync(payload);

      tokenStore.setAccessToken(response.accessToken);

      queryClient.setQueryData(
        CURRENT_USER_QUERY_KEY,
        response.user,
      );

      setIsSessionReady(true);

      return response.user;
    },
    [verifySignupOtpAsync, queryClient],
  );

  // Logout
  const logout = useCallback(async () => {
    try {
      await logoutAsync();
    } finally {
      tokenStore.clearAccessToken();
      setIsSessionReady(false);

      queryClient.removeQueries({
        queryKey: CURRENT_USER_QUERY_KEY,
        exact: true,
      });
    }
  }, [logoutAsync, queryClient]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      login,
      signup,
      verifySignupOtp,
      logout,
    }),
    [
      user,
      isAuthenticated,
      isLoading,
      login,
      signup,
      verifySignupOtp,
      logout,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuthContext must be used inside AuthProvider",
    );
  }

  return context;
}
