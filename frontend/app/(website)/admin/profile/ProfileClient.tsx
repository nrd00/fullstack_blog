"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { useAuth } from "@/app/context/AuthContext";
import ProfileForm from "@/components/ProfileForm";

export default function ProfileClient() {
  const { user, isReady, isLoggedIn, updateProfile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isReady && !isLoggedIn) {
      router.replace("/login");
    }
  }, [isReady, isLoggedIn, router]);

  if (!isReady) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-slate-500">
        <LoaderCircle className="mr-2 animate-spin" />
        Loading profile...
      </div>
    );
  }

  if (!isLoggedIn || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-slate-500">
        Redirecting...
      </div>
    );
  }

  return (
    <ProfileForm
      key={user.id}
      user={user}
      updateProfile={updateProfile}
    />
  );
}