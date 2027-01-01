"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Heart,
  KeyRound,
  Laptop,
  LogOut,
  Package,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { useLang } from "@/i18n/LanguageContext";
import { ApiError, IS_BACKEND_CONFIGURED } from "@/lib/apiClient";
import { authService } from "@/services/authService";
import type {
  AuthConfigDto,
  CaptchaImageDto,
  LoginChallengeDto,
} from "@/types/api";
import SplitWords from "@/components/ui/SplitWords";
import GlassCard from "@/components/ui/GlassCard";
import ProductCard from "@/components/ui/ProductCard";
import MagneticButton from "@/components/ui/MagneticButton";

export default function AccountPage() {
  const {
    user,
    sessions,
    isAuthenticated,
    isRestoring,
    isBackendConfigured,
    completeAuth,
    loadSessions,
    revokeSession,
    logout,
    logoutAll,
  } = useAuth();
  const { wishlist } = useStore();
  const { t, lang, fmt } = useLang();

  // Signed-in workspace tab
  const [tab, setTab] = useState<"profile" | "sessions" | "wishlist" | "orders">(
    isAuthenticated ? "profile" : "wishlist"
  );

  // Auth config & captcha from AloBisim.Api
  const [authConfig, setAuthConfig] = useState<AuthConfigDto | null>(null);
  const [configError, setConfigError] = useState("");
  const [captcha, setCaptcha] = useState<CaptchaImageDto | null>(null);
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaLoading, setCaptchaLoading] = useState(false);

  // Login mode & forms
  const [loginMethod, setLoginMethod] = useState<"otp" | "password">("otp");
  const [isRegistering, setIsRegistering] = useState(false);
  const [deviceName, setDeviceName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Mobile OTP state
  const [mobileNumber, setMobileNumber] = useState("");
  const [otpStep, setOtpStep] = useState<"request" | "verify">("request");
  const [otpCode, setOtpCode] = useState("");
  const [otpDevCode, setOtpDevCode] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(0);

  // Password + 2FA state
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [challenge, setChallenge] = useState<LoginChallengeDto | null>(null);
  const [challengeCode, setChallengeCode] = useState("");

  const fetchCaptcha = useCallback(async () => {
    if (!IS_BACKEND_CONFIGURED) return;
    setCaptchaLoading(true);
    try {
      const c = await authService.getCaptcha();
      setCaptcha(c);
      setCaptchaCode("");
    } catch {
      setCaptcha(null);
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  // Load auth config on mount if backend is configured
  useEffect(() => {
    if (!IS_BACKEND_CONFIGURED || isAuthenticated) return;
    let active = true;

    authService
      .getConfig()
      .then((cfg) => {
        if (!active) return;
        setAuthConfig(cfg);
        if (!cfg.mobileLoginEnabled && cfg.passwordLoginEnabled) {
          setLoginMethod("password");
        }
        if (cfg.captchaEnabled) {
          fetchCaptcha();
        }
      })
      .catch((err) => {
        if (!active) return;
        setConfigError(
          err instanceof Error ? err.message : "Failed to load auth config"
        );
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, fetchCaptcha]);

  // Refresh sessions when entering sessions tab
  useEffect(() => {
    if (isAuthenticated && tab === "sessions") {
      loadSessions();
    }
  }, [isAuthenticated, tab, loadSessions]);

  useEffect(() => {
    if (isAuthenticated) {
      setTab("profile");
    }
  }, [isAuthenticated]);

  // Countdown for OTP resend
  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = window.setInterval(() => {
      setResendTimer((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendTimer]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const otpRequest = {
        mobileNumber: mobileNumber.trim(),
        captchaId: captcha?.captchaId ?? null,
        captchaCode: captchaCode.trim() || null,
      };
      const res = isRegistering
        ? await authService.registerCustomer(otpRequest)
        : await authService.requestOtp(otpRequest);
      // Once registration creates the account, subsequent resend requests use the normal login OTP endpoint.
      setIsRegistering(false);
      setOtpDevCode(res.devCode ?? null);
      setResendTimer(res.resendAfterSeconds || 60);
      setOtpStep("verify");
      if (authConfig?.captchaEnabled) await fetchCaptcha();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Failed to request OTP");
      if (authConfig?.captchaEnabled) await fetchCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const auth = await authService.verifyOtp({
        mobileNumber: mobileNumber.trim(),
        code: otpCode.trim(),
        captchaId: captcha?.captchaId ?? null,
        captchaCode: captchaCode.trim() || null,
        deviceName: deviceName.trim() || navigator.userAgent.slice(0, 60),
      });
      await completeAuth(auth);
      setOtpCode("");
      setOtpDevCode(null);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "OTP verification failed");
      if (authConfig?.captchaEnabled) await fetchCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const res = await authService.loginWithPassword({
        userName: userName.trim(),
        password,
        captchaId: captcha?.captchaId ?? null,
        captchaCode: captchaCode.trim() || null,
        deviceName: deviceName.trim() || navigator.userAgent.slice(0, 60),
      });

      if (res.requiresOtp && res.challenge) {
        setChallenge(res.challenge);
        setResendTimer(res.challenge.resendAfterSeconds || 60);
        if (authConfig?.captchaEnabled) await fetchCaptcha();
      } else if (res.auth) {
        await completeAuth(res.auth);
        setPassword("");
      }
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Login failed");
      if (authConfig?.captchaEnabled) await fetchCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge) return;
    setFormError("");
    setSubmitting(true);
    try {
      const auth = await authService.verifyLoginChallenge({
        challengeId: challenge.challengeId,
        code: challengeCode.trim(),
        captchaId: captcha?.captchaId ?? null,
        captchaCode: captchaCode.trim() || null,
        deviceName: deviceName.trim() || navigator.userAgent.slice(0, 60),
      });
      await completeAuth(auth);
      setChallenge(null);
      setChallengeCode("");
      setPassword("");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "2FA verification failed");
      if (authConfig?.captchaEnabled) await fetchCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendChallenge = async () => {
    if (!challenge || resendTimer > 0) return;
    setFormError("");
    setSubmitting(true);
    try {
      const next = await authService.resendLoginChallenge({
        challengeId: challenge.challengeId,
        captchaId: captcha?.captchaId ?? null,
        captchaCode: captchaCode.trim() || null,
      });
      setChallenge(next);
      setResendTimer(next.resendAfterSeconds || 60);
      if (authConfig?.captchaEnabled) await fetchCaptcha();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Resend failed");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (iso?: string | null) => {
    if (!iso) return "—";
    try {
      return new Intl.DateTimeFormat(
        lang === "en" ? "en-US" : lang === "ar" ? "ar-SA" : "fa-IR",
        { dateStyle: "medium", timeStyle: "short" }
      ).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const CaptchaBox = authConfig?.captchaEnabled ? (
    <div className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/70 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[var(--muted)]">
          {t.account.captchaLabel}
        </span>
        <button
          type="button"
          onClick={fetchCaptcha}
          disabled={captchaLoading}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent)] hover:underline"
        >
          <RefreshCw className={`size-3 ${captchaLoading ? "animate-spin" : ""}`} />
          {t.account.captchaRefresh}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {captcha ? (
          <img
            src={`data:${captcha.contentType};base64,${captcha.imageBase64}`}
            alt={t.account.captchaLabel}
            className="h-12 rounded-xl border border-[var(--border-strong)] bg-white object-contain"
          />
        ) : (
          <div className="h-12 w-32 animate-pulse rounded-xl bg-[var(--surface)]" />
        )}
        <input
          required
          value={captchaCode}
          onChange={(e) => setCaptchaCode(e.target.value)}
          placeholder={t.account.captchaPlaceholder}
          dir="ltr"
          className="font-mono flex-1 min-w-[140px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>
    </div>
  ) : null;

  return (
    <div className="pb-24 pt-28 md:pt-36">
      <div className="mx-auto max-w-7xl px-6">
        <span
          className={`glass font-mono inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold ${
            isBackendConfigured ? "text-[var(--accent-2)]" : "text-[var(--accent)]"
          }`}
        >
          <UserCheck className="size-3.5" />
          {isBackendConfigured ? t.account.apiBadge : t.account.backendOfflineBadge}
        </span>

        <h1 className="display mt-4 text-[clamp(2rem,4.5vw,3.5rem)] font-black text-[var(--fg)]">
          <SplitWords text={t.account.title} />
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--muted)]">
          {t.account.sub}
        </p>

        {/* Auth Section or Active Profile Banner */}
        {isRestoring ? (
          <GlassCard tilt={0} className="mt-8 max-w-xl p-8">
            <div className="h-24 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
          </GlassCard>
        ) : !isBackendConfigured ? (
          <GlassCard tilt={0} className="mt-8 max-w-2xl border-amber-500/35 p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[var(--accent)]" />
              <div>
                <h2 className="text-base font-black text-[var(--fg)]">
                  {t.account.backendOfflineTitle}
                </h2>
                <p className="mt-2 text-xs leading-7 text-[var(--muted)] sm:text-sm">
                  {t.account.backendOfflineDesc}
                </p>
              </div>
            </div>
          </GlassCard>
        ) : !isAuthenticated ? (
          <GlassCard tilt={0} className="mt-8 max-w-xl p-6 sm:p-8">
            {configError && (
              <div className="mb-4 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs font-bold text-rose-400">
                {configError}
              </div>
            )}

            {/* Auth Method Switcher */}
            <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-4">
              {(!authConfig || authConfig.mobileLoginEnabled) && (
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod("otp");
                    setFormError("");
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    loginMethod === "otp"
                      ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "glass text-[var(--fg)]"
                  }`}
                >
                  <Smartphone className="size-3.5" />
                  {t.account.tabMobileOtp}
                </button>
              )}
              {(!authConfig || authConfig.passwordLoginEnabled) && (
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod("password");
                    setFormError("");
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    loginMethod === "password"
                      ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "glass text-[var(--fg)]"
                  }`}
                >
                  <KeyRound className="size-3.5" />
                  {t.account.tabPassword}
                </button>
              )}
            </div>

            {formError && (
              <div className="mt-4 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs font-bold text-rose-400">
                {formError}
              </div>
            )}

            {/* Mobile OTP Flow */}
            {loginMethod === "otp" && (
              <div className="mt-5">
                {otpStep === "request" && (
                  <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-2">
                    <button type="button" onClick={() => { setIsRegistering(false); setFormError(""); }} className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${!isRegistering ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "text-[var(--muted)]"}`}>
                      {lang === "fa" ? "ورود به حساب" : lang === "ar" ? "تسجيل الدخول" : "Sign in"}
                    </button>
                    <button type="button" onClick={() => { setIsRegistering(true); setFormError(""); }} className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${isRegistering ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "text-[var(--muted)]"}`}>
                      {lang === "fa" ? "ثبت‌نام با شماره موبایل" : lang === "ar" ? "إنشاء حساب برقم الهاتف" : "Create account with mobile"}
                    </button>
                  </div>
                )}
                {otpStep === "request" && isRegistering && (
                  <p className="mb-4 text-xs leading-6 text-[var(--muted)]">
                    {lang === "fa" ? "حساب با شماره موبایل ساخته می‌شود؛ نام، نشانی و اطلاعات تکمیلی را هنگام ثبت سفارش وارد می‌کنید." : lang === "ar" ? "يتم إنشاء الحساب برقم الهاتف؛ وتُكمل الاسم والعنوان والبيانات الأخرى عند تقديم الطلب." : "Your account is created with your mobile number. Add your name, address and remaining details during checkout."}
                  </p>
                )}
                {otpStep === "request" ? (
                  <form onSubmit={handleRequestOtp} className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[var(--muted)]">
                        {t.account.mobileLabel}
                      </label>
                      <input
                        required
                        dir="ltr"
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder={t.account.mobilePlaceholder}
                        className="font-mono w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                    {CaptchaBox}
                    <MagneticButton type="submit" disabled={submitting} size="md">
                      {isRegistering
                        ? (lang === "fa" ? "ایجاد حساب و دریافت کد" : lang === "ar" ? "إنشاء الحساب وإرسال الرمز" : "Create account & send code")
                        : t.account.requestOtpBtn}
                    </MagneticButton>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5 text-xs">
                      <span>
                        {t.account.otpSentTo}{" "}
                        <strong className="font-mono text-[var(--fg)]" dir="ltr">
                          {mobileNumber}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpStep("request");
                          setOtpCode("");
                        }}
                        className="font-bold text-[var(--accent)] hover:underline"
                      >
                        {t.account.changeMobile}
                      </button>
                    </div>

                    {otpDevCode && (
                      <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 font-mono text-xs text-[var(--accent-2)]">
                        {t.account.devCodeHint} <strong>{otpDevCode}</strong>
                      </div>
                    )}

                    <input
                      required
                      dir="ltr"
                      maxLength={authConfig?.otpLength || 8}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="••••••"
                      className="font-mono w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-center text-lg font-black tracking-[0.4em] text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                    />

                    <input
                      value={deviceName}
                      onChange={(e) => setDeviceName(e.target.value)}
                      placeholder={t.account.deviceNamePlaceholder}
                      className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-2.5 text-xs text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                    />

                    {CaptchaBox}

                    <div className="flex flex-wrap items-center gap-3">
                      <MagneticButton type="submit" disabled={submitting} size="md">
                        {t.account.verifyOtpBtn}
                      </MagneticButton>
                      <button
                        type="button"
                        disabled={resendTimer > 0 || submitting}
                        onClick={handleRequestOtp}
                        className="text-xs font-bold text-[var(--muted)] hover:text-[var(--accent)] disabled:opacity-50"
                      >
                        {resendTimer > 0
                          ? `${fmt(resendTimer)} ${t.account.resendWait}`
                          : t.account.resendOtpBtn}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Password + Optional 2FA Challenge Flow */}
            {loginMethod === "password" && (
              <div className="mt-5">
                {!challenge ? (
                  <form onSubmit={handlePasswordLogin} className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[var(--muted)]">
                        {t.account.userNameLabel}
                      </label>
                      <input
                        required
                        dir="ltr"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder={t.account.userNamePlaceholder}
                        className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[var(--muted)]">
                        {t.account.passwordLabel}
                      </label>
                      <input
                        required
                        type="password"
                        dir="ltr"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t.account.passwordPlaceholder}
                        className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                    <input
                      value={deviceName}
                      onChange={(e) => setDeviceName(e.target.value)}
                      placeholder={t.account.deviceNamePlaceholder}
                      className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-2.5 text-xs text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    {CaptchaBox}
                    <MagneticButton type="submit" disabled={submitting} size="md">
                      {t.account.loginBtn}
                    </MagneticButton>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyChallenge} className="space-y-4">
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-xs">
                      {t.account.otpSentTo}{" "}
                      <strong className="font-mono text-[var(--fg)]" dir="ltr">
                        {challenge.maskedMobile}
                      </strong>
                    </div>

                    {challenge.devCode && (
                      <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 font-mono text-xs text-[var(--accent-2)]">
                        {t.account.devCodeHint} <strong>{challenge.devCode}</strong>
                      </div>
                    )}

                    <input
                      required
                      dir="ltr"
                      value={challengeCode}
                      onChange={(e) => setChallengeCode(e.target.value)}
                      placeholder="••••••"
                      className="font-mono w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-center text-lg font-black tracking-[0.4em] text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                    />

                    {CaptchaBox}

                    <div className="flex flex-wrap items-center gap-3">
                      <MagneticButton type="submit" disabled={submitting} size="md">
                        {t.account.verify2faBtn}
                      </MagneticButton>
                      <button
                        type="button"
                        disabled={resendTimer > 0 || submitting}
                        onClick={handleResendChallenge}
                        className="text-xs font-bold text-[var(--muted)] hover:text-[var(--accent)] disabled:opacity-50"
                      >
                        {resendTimer > 0
                          ? `${fmt(resendTimer)} ${t.account.resendWait}`
                          : t.account.resendOtpBtn}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </GlassCard>
        ) : (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div>
              <div className="text-lg font-black text-[var(--fg)]">
                {[user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
                  user?.userName}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 font-mono text-xs text-[var(--muted)]">
                <span>@{user?.userName}</span>
                {user?.phoneNumber && <span dir="ltr">{user.phoneNumber}</span>}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={logoutAll}
                className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[var(--fg)] hover:border-[var(--accent)]"
              >
                <ShieldCheck className="size-3.5 text-[var(--accent)]" />
                {t.account.signOutAllBtn}
              </button>
              <button
                type="button"
                onClick={logout}
                className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-rose-400 hover:border-rose-400"
              >
                <LogOut className="size-3.5" />
                {t.account.signOutBtn}
              </button>
            </div>
          </div>
        )}

        {/* Workspace Tabs */}
        <div className="mt-10 flex flex-wrap gap-2">
          {isAuthenticated && (
            <>
              <button
                type="button"
                onClick={() => setTab("profile")}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition ${
                  tab === "profile"
                    ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "glass text-[var(--fg)]"
                }`}
              >
                <UserCheck className="size-4" />
                {t.account.tabProfile}
              </button>
              <button
                type="button"
                onClick={() => setTab("sessions")}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition ${
                  tab === "sessions"
                    ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "glass text-[var(--fg)]"
                }`}
              >
                <Laptop className="size-4" />
                {t.account.tabSessions} ({fmt(sessions.length)})
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setTab("wishlist")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition ${
              tab === "wishlist"
                ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                : "glass text-[var(--fg)]"
            }`}
          >
            <Heart className="size-4" />
            {t.account.tabWishlist} ({fmt(wishlist.length)})
          </button>
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition ${
              tab === "orders"
                ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                : "glass text-[var(--fg)]"
            }`}
          >
            <Package className="size-4" />
            {t.account.tabOrders}
          </button>
        </div>

        {/* Tab Content */}
        <div className="mt-8">
          {tab === "profile" && isAuthenticated && user && (
            <GlassCard tilt={0} className="p-6 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <div className="text-xs text-[var(--muted)]">{t.account.userNameLabel}</div>
                  <div className="font-mono mt-1 text-sm font-black text-[var(--fg)]">
                    {user.userName}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--muted)]">{t.account.mobileLabel}</div>
                  <div className="font-mono mt-1 text-sm font-black text-[var(--fg)]" dir="ltr">
                    {user.phoneNumber || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--muted)]">{t.account.rolesLabel}</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {user.roles.map((r) => (
                      <span
                        key={r.id}
                        className="rounded-full bg-[var(--accent)]/15 px-3 py-0.5 text-xs font-bold text-[var(--accent)]"
                      >
                        {lang === "en" ? r.nameEn || r.nameFa : r.nameFa || r.nameEn}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </GlassCard>
          )}

          {tab === "sessions" && isAuthenticated && (
            <div className="space-y-4">
              {sessions.length === 0 ? (
                <GlassCard tilt={0} className="p-8 text-center text-sm text-[var(--muted)]">
                  {t.account.noSessions}
                </GlassCard>
              ) : (
                sessions.map((s) => (
                  <GlassCard key={s.id} tilt={0} className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Laptop className="size-4 text-[var(--accent)]" />
                        <span className="text-sm font-black text-[var(--fg)]">
                          {s.deviceName}
                        </span>
                        {s.isCurrent && (
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-2)]">
                            {t.account.currentDevice}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-4 font-mono text-xs text-[var(--muted)]">
                        <span>
                          {t.account.ipLabel}: {s.ipAddress}
                        </span>
                        <span>
                          {t.account.lastUsedLabel}: {formatDate(s.lastUsedAt || s.createdDate)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => revokeSession(s.id)}
                      className="glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-rose-400 hover:border-rose-400"
                    >
                      <Trash2 className="size-3.5" />
                      {t.account.revokeSession}
                    </button>
                  </GlassCard>
                ))
              )}
            </div>
          )}

          {tab === "wishlist" && (
            <>
              {wishlist.length === 0 ? (
                <GlassCard tilt={0} className="p-8 text-center text-sm text-[var(--muted)]">
                  {t.account.noWishlist}
                </GlassCard>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {wishlist.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </>
          )}

          {tab === "orders" && (
            <GlassCard tilt={0} className="p-8 text-center text-sm text-[var(--muted)]">
              {t.account.noOrders}
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
