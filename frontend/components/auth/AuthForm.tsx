"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { ArrowRight, X } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import axiosInstance from "@/libs/axiosinstances";

import AuthBrandPanel from "./AuthBrandPanel";
import AuthFeedback from "./AuthFeedback";
import AuthFormFields from "./AuthFormFields";
import type { AuthFormData, AuthMode } from "./auth.type";

type AuthFormProps = {
  mode: AuthMode;
};

const AUTH_COPY: Record<
  AuthMode,
  { title: string; description: string; submitLabel: string }
> = {
  login: {
    title: "Welcome Back",
    description:
      "Sign in to your account to continue reading and writing amazing stories.",
    submitLabel: "Login",
  },
  signup: {
    title: "Create Account",
    description: "Create your account and start sharing your ideas with the world.",
    submitLabel: "Create Account",
  },
  "forgot-password": {
    title: "Forgot Password?",
    description:
      "Enter your email address and we'll help you recover your account.",
    submitLabel: "Send Reset Link",
  },
  "reset-password": {
    title: "Set New Password",
    description: "Choose a new password to secure your account.",
    submitLabel: "Update Password",
  },
};

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      error.message ||
      "Something went wrong. Please try again."
    );
  }

  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
}

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { login } = useAuth();

  const [formData, setFormData] = useState<AuthFormData>({
    name: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const isLogin = mode === "login";
  const isSignup = mode === "signup";
  const isForgotPassword = mode === "forgot-password";
  const isResetPassword = mode === "reset-password";

  const copy = AUTH_COPY[mode];

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (isLogin) {
        const success = await login(
          formData.email.trim().toLowerCase(),
          formData.password
        );

        if (!success) {
          setError("Invalid email or password.");
          return;
        }

        router.replace("/admin");
        return;
      }

      if (isSignup) {
        const normalizedEmail = formData.email.trim().toLowerCase();

        const response = await axiosInstance.post("/auth/register", {
          name: formData.name.trim(),
          email: normalizedEmail,
          password: formData.password,
        });

        // Registration now sends OTP; MongoDB user is created after verification.
        if (response.data.success) {
          router.push(
            `/verify-otp?email=${encodeURIComponent(
              response.data.email || normalizedEmail
            )}`
          );
        }

        return;
      }

      if (isForgotPassword) {
        const response = await axiosInstance.post("/auth/forgot-password", {
          email: formData.email.trim().toLowerCase(),
        });

        setMessage(
          response.data.message ||
            "Password reset instructions have been sent to your email."
        );
        return;
      }

      if (isResetPassword) {
        const resetToken = new URLSearchParams(window.location.search).get(
          "token"
        );

        if (!resetToken) {
          setError("Password reset token is missing or invalid.");
          return;
        }

        const response = await axiosInstance.post("/auth/reset-password", {
          token: resetToken,
          password: formData.password,
        });

        setMessage(response.data.message || "Password updated successfully!");
        router.push("/login");
      }
    } catch (submitError: unknown) {
      console.error("Authentication error:", submitError);
      setError(getErrorMessage(submitError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f7f9] px-4 py-8 sm:px-6 lg:flex lg:items-center lg:justify-center lg:py-12">
      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[28px] border border-black/6 bg-white shadow-[0_24px_80px_rgba(20,30,50,0.10)] lg:min-h-172.5 lg:grid-cols-2">
        <AuthBrandPanel />

        <section className="relative flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <Link
            href="/"
            aria-label="Back to home"
            className="absolute right-5 top-5 flex size-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-black sm:right-7 sm:top-7"
          >
            <X size={20} strokeWidth={1.6} />
          </Link>

          <div className="mb-7 mt-7 sm:mb-8 sm:mt-0">
            <h2 className="text-3xl font-medium tracking-tight text-[#171717] sm:text-4xl">
              {copy.title}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-gray-500 sm:text-base">
              {copy.description}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <AuthFormFields
              mode={mode}
              formData={formData}
              showPassword={showPassword}
              remember={remember}
              onChange={handleChange}
              onTogglePassword={() =>
                setShowPassword((previous) => !previous)
              }
              onRememberChange={setRemember}
            />

            <AuthFeedback error={error} message={message} />

            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-3.5 text-sm font-medium text-white transition duration-200 hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Please wait..." : copy.submitLabel}
              <ArrowRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>
          </form>

          {(isLogin || isSignup) && (
            <>
              <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-gray-200" />
                <span className="text-[11px] font-medium tracking-[0.25em] text-gray-400">
                  OR
                </span>
                <div className="h-px flex-1 bg-gray-200" />
              </div>

              <button
                type="button"
                onClick={() =>
                  setError("Google sign-in has not been configured yet.")
                }
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 px-4 py-3.5 text-sm font-medium text-gray-700 transition hover:border-gray-400 hover:bg-gray-50"
              >
                <span className="text-lg font-bold text-[#4285F4]">G</span>
                Continue with Google
              </button>
            </>
          )}

          <div className="mt-7 text-center text-sm text-gray-500">
            {isLogin && (
              <>
                Don&apos;t have an account?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-black hover:underline"
                >
                  Sign up
                </Link>
              </>
            )}

            {isSignup && (
              <>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-black hover:underline"
                >
                  Login
                </Link>
              </>
            )}

            {isForgotPassword && (
              <>
                Remember your password?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-black hover:underline"
                >
                  Back to login
                </Link>
              </>
            )}

            {isResetPassword && (
              <>
                Back to{" "}
                <Link
                  href="/login"
                  className="font-semibold text-black hover:underline"
                >
                  login
                </Link>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
