"use client";

import {  useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { ArrowRight, Mail, RefreshCw, X } from "lucide-react";
import axiosInstance from "@/libs/axiosinstances";
import AuthBrandPanel from "./AuthBrandPanel";
import AuthFeedback from "./AuthFeedback";
import { useSearchParams } from "next/navigation";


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

export default function OTPVerificationForm() {
  const router = useRouter();

  
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);

  // Read the email passed from AuthForm: /verify-otp?email=...
  const searchParams = useSearchParams();

   const email = searchParams.get("email")?.trim().toLowerCase() || "";

  async function handleVerifyOTP(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!email) {
      setError("Email address is missing. Please register again.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter the 6-digit OTP sent to your email.");
      return;
    }

    setLoading(true);

    try {
      const response = await axiosInstance.post("/auth/verify-otp", {
        email,
        otp,
      });

      if (response.data.success) {
        setVerified(true);
        setMessage(
          response.data.message || "Your email has been verified successfully."
        );
      }
    } catch (verifyError: unknown) {
      console.error("OTP verification error:", verifyError);
      setError(getErrorMessage(verifyError));
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOTP() {
    setError("");
    setMessage("");

    if (!email) {
      setError("Email address is missing. Please register again.");
      return;
    }

    setLoading(true);

    try {
      const response = await axiosInstance.post("/auth/resend-otp", {
        email,
      });

      if (response.data.success) {
        setOtp("");
        setMessage(response.data.message || "A new OTP has been sent.");
      }
    } catch (resendError: unknown) {
      console.error("Resend OTP error:", resendError);
      setError(getErrorMessage(resendError));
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
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-700">
              <Mail size={22} />
            </div>

            <h2 className="text-3xl font-medium tracking-tight text-[#171717] sm:text-4xl">
              Verify Your Email
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-gray-500 sm:text-base">
              We sent a 6-digit verification code to{" "}
              <span className="font-medium text-gray-800">
                {email || "your email address"}
              </span>
              . Enter the code below to finish creating your account.
            </p>
          </div>

          {verified ? (
            <div className="space-y-5">
              <AuthFeedback message={message} />
              <button
                type="button"
                onClick={() => router.replace("/login")}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-black"
              >
                Continue to Login
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>
            </div>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="otp"
                  className="text-sm font-medium text-gray-800"
                >
                  Verification Code
                </label>

                <input
                  id="otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(event) =>
                    setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-gray-200 px-4 py-4 text-center text-xl tracking-[0.5em] outline-none transition placeholder:text-sm placeholder:tracking-normal focus:border-gray-500 focus:ring-2 focus:ring-black/5 disabled:bg-gray-50"
                />
              </div>

              <AuthFeedback error={error} message={message} />

              <button
                type="submit"
                disabled={loading || otp.length !== 6 || !email}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Verify Email"}
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>

              <div className="text-center text-sm text-gray-500">
                Didn&apos;t receive the code?{" "}
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={loading || !email}
                  className="inline-flex items-center gap-1 font-semibold text-black hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw size={13} />
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          <div className="mt-7 text-center text-sm text-gray-500">
            Wrong email address?{" "}
            <Link
              href="/signup"
              className="font-semibold text-black hover:underline"
            >
              Register again
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
