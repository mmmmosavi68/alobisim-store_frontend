import { apiRequest } from "@/lib/apiClient";
import type {
  AuthConfigDto,
  AuthResponseDto,
  CaptchaImageDto,
  LoginChallengeDto,
  MeDto,
  PasswordLoginDto,
  PasswordLoginResponseDto,
  RequestOtpDto,
  RequestOtpResponseDto,
  ResendLoginChallengeDto,
  SessionDto,
  VerifyLoginChallengeDto,
  VerifyOtpDto,
} from "@/types/api";

export const authService = {
  getConfig: () => apiRequest<AuthConfigDto>("/api/v1/Auth/config"),

  getCaptcha: () => apiRequest<CaptchaImageDto>("/api/v1/Auth/captcha"),

  registerCustomer: (dto: RequestOtpDto) =>
    apiRequest<RequestOtpResponseDto>("/api/v1/Auth/register", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  requestOtp: (dto: RequestOtpDto) =>
    apiRequest<RequestOtpResponseDto>("/api/v1/Auth/otp/request", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  verifyOtp: (dto: VerifyOtpDto) =>
    apiRequest<AuthResponseDto>("/api/v1/Auth/otp/verify", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  loginWithPassword: (dto: PasswordLoginDto) =>
    apiRequest<PasswordLoginResponseDto>("/api/v1/Auth/login", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  verifyLoginChallenge: (dto: VerifyLoginChallengeDto) =>
    apiRequest<AuthResponseDto>("/api/v1/Auth/login/verify", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  resendLoginChallenge: (dto: ResendLoginChallengeDto) =>
    apiRequest<LoginChallengeDto>("/api/v1/Auth/login/resend", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  getMe: () => apiRequest<MeDto>("/api/v1/Auth/me", { auth: true }),

  getSessions: () => apiRequest<SessionDto[]>("/api/v1/Auth/sessions", { auth: true }),

  revokeSession: (sessionId: string) =>
    apiRequest<unknown>(`/api/v1/Auth/sessions/${sessionId}`, {
      method: "DELETE",
      auth: true,
    }),

  logout: () =>
    apiRequest<unknown>("/api/v1/Auth/logout", {
      method: "POST",
      auth: true,
      skipAuthRetry: true,
    }),

  logoutAll: () =>
    apiRequest<unknown>("/api/v1/Auth/logout-all", {
      method: "POST",
      auth: true,
    }),
};
