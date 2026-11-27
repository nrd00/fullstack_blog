import type { ChangeEvent } from "react";
import Link from "next/link";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import type { AuthFormData, AuthMode } from "./auth.type";

type AuthFormFieldsProps = {
  mode: AuthMode;
  formData: AuthFormData;
  showPassword: boolean;
  remember: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onTogglePassword: () => void;
  onRememberChange: (checked: boolean) => void;
};

export default function AuthFormFields({
  mode,
  formData,
  showPassword,
  remember,
  onChange,
  onTogglePassword,
  onRememberChange,
}: AuthFormFieldsProps) {
  const isLogin = mode === "login";
  const isSignup = mode === "signup";
  const isResetPassword = mode === "reset-password";
  const showPasswordField =
    isLogin || isSignup || isResetPassword;

  return (
    <>
      {isSignup && (
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium text-gray-800">
            Full Name
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 transition focus-within:border-gray-500 focus-within:ring-2 focus-within:ring-black/5">
            <UserRound size={19} className="shrink-0 text-gray-400" />
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              required
              value={formData.name}
              onChange={onChange}
              className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-gray-400"
            />
          </div>
        </div>
      )}

      {!isResetPassword && (
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-gray-800">
            Email Address
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 transition focus-within:border-gray-500 focus-within:ring-2 focus-within:ring-black/5">
            <Mail size={19} className="shrink-0 text-gray-400" />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              value={formData.email}
              onChange={onChange}
              className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-gray-400"
            />
          </div>
        </div>
      )}

      {showPasswordField && (
        <div className="space-y-2">
          <label
            htmlFor="password"
            className="text-sm font-medium text-gray-800"
          >
            {isResetPassword ? "New Password" : "Password"}
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 transition focus-within:border-gray-500 focus-within:ring-2 focus-within:ring-black/5">
            <LockKeyhole size={19} className="shrink-0 text-gray-400" />

            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isLogin ? "current-password" : "new-password"}
              placeholder={
                isLogin ? "Enter your password" : "Create a strong password"
              }
              minLength={8}
              required
              value={formData.password}
              onChange={onChange}
              className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-gray-400"
            />

            <button
              type="button"
              onClick={onTogglePassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="shrink-0 text-gray-400 transition hover:text-black"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>
      )}

      {isLogin && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-gray-600">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => onRememberChange(event.target.checked)}
              className="size-4 accent-black"
            />
            Remember me
          </label>

          <Link
            href="/forgot-password"
            className="font-medium text-gray-800 transition hover:text-gray-500"
          >
            Forgot password?
          </Link>
        </div>
      )}

      {isSignup && (
        <p className="text-xs leading-5 text-gray-500">
          By creating an account, you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-4">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-4">
            Privacy Policy
          </Link>
          .
        </p>
      )}
    </>
  );
}
