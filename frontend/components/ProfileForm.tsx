"use client";

import { ArrowLeft, UserRound, CheckCircle2, LoaderCircle, Save } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";


type ProfileFormProps = {
  user: {
    id: string;
    name: string;
    email: string;
  };
  updateProfile: (
    name: string,
    email: string,
  ) => Promise<unknown>;
};

function ProfileForm({ user, updateProfile }: ProfileFormProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await updateProfile(name, email);
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update profile. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    // Move your existing <main> and profile form JSX here.
    // Keep the existing design and replace the old state references
    // with the state declared in this component.
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950"
        >
          <ArrowLeft size={16} /> Back to dashboard
        </Link>
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-slate-900 px-6 py-8 text-white sm:px-9">
            <div className="flex items-center gap-4">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-white/10">
                <UserRound size={27} />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Your profile</h1>
                <p className="mt-1 text-sm text-slate-300">
                  Manage your account information
                </p>
              </div>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-9">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-2 block text-sm font-semibold"
              >
                Full name
              </label>
              <input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={80}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-500 focus:ring-4 focus:ring-slate-100"
                placeholder="Your name"
              />
            </div>
            <div>
              <label
                htmlFor="profile-email"
                className="mb-2 block text-sm font-semibold"
              >
                Email address
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-500 focus:ring-4 focus:ring-slate-100"
                placeholder="you@example.com"
              />
            </div>
            <p className="text-xs leading-5 text-slate-500">
              Changing your email updates the address associated with this
              account. Make sure you can access the new address.
            </p>
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}
            {success && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
              >
                <CheckCircle2 size={17} />
                {success}
              </p>
            )}
            <div className="flex justify-end border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={loading || !name.trim() || !email.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {loading ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}



export default ProfileForm;