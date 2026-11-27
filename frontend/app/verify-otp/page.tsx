import { Suspense } from "react";
import OTPVerificationForm from "@/components/auth/OTPVerificationForm";

export default function VerifyOTPPage() {
  return (
    <Suspense fallback={<div>Loading OTP verification...</div>}>
      <OTPVerificationForm />
    </Suspense>
  );
}