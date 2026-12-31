// Exact DTO contracts mirrored from AloBisim.Api (ASP.NET Core .NET 10)

export interface ApiResult<T = unknown> {
  isSuccess: boolean;
  statusCode: number;
  message?: string | null;
  errorCode?: string | null;
  data?: T | null;
}

export interface RoleDto {
  id: string;
  nameEn?: string | null;
  nameFa?: string | null;
}

export interface AuthConfigDto {
  captchaEnabled: boolean;
  captchaProvider?: string | null;
  mobileLoginEnabled: boolean;
  passwordLoginEnabled: boolean;
  passwordLoginRequiresOtp: boolean;
  otpLength: number;
}

export interface CaptchaImageDto {
  captchaId: string;
  imageBase64: string;
  contentType: string;
  expiresInSeconds: number;
}

export interface RequestOtpDto {
  mobileNumber: string;
  captchaId?: string | null;
  captchaCode?: string | null;
}

export interface RequestOtpResponseDto {
  devCode?: string | null;
  expiresInSeconds: number;
  resendAfterSeconds: number;
}

export interface VerifyOtpDto {
  mobileNumber: string;
  code: string;
  captchaId?: string | null;
  captchaCode?: string | null;
  deviceName?: string | null;
}

export interface PasswordLoginDto {
  userName: string;
  password: string;
  captchaId?: string | null;
  captchaCode?: string | null;
  deviceName?: string | null;
}

export interface LoginChallengeDto {
  challengeId: string;
  maskedMobile: string;
  expiresInSeconds: number;
  resendAfterSeconds: number;
  devCode?: string | null;
}

export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  sessionId: string;
}

export interface PasswordLoginResponseDto {
  requiresOtp: boolean;
  challenge?: LoginChallengeDto | null;
  auth?: AuthResponseDto | null;
}

export interface VerifyLoginChallengeDto {
  challengeId: string;
  code: string;
  captchaId?: string | null;
  captchaCode?: string | null;
  deviceName?: string | null;
}

export interface ResendLoginChallengeDto {
  challengeId: string;
  captchaId?: string | null;
  captchaCode?: string | null;
}

export interface RefreshTokenRequestDto {
  refreshToken: string;
}

export interface MeDto {
  id: string;
  userName: string;
  firstName?: string | null;
  lastName?: string | null;
  phoneNumber?: string | null;
  roles: RoleDto[];
}

export interface SessionDto {
  id: string;
  deviceName: string;
  userAgent?: string | null;
  ipAddress: string;
  createdDate: string;
  lastUsedAt?: string | null;
  refreshTokenExpireDate: string;
  isCurrent: boolean;
}
