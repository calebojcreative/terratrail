"use client";

import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AuthPage() {
  const router = useRouter();

  const { user, isGuest } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleAuth = async (event) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      if (mode === "signup") {
        if (isGuest && user) {
          // Upgrade the existing guest account.
          const { error } = await supabase.auth.updateUser({
            email,
            password,
          });

          if (error) throw error;

          setMessage(
            "Your guest account has been upgraded! Your saved destinations are preserved. Check your email if confirmation is required.",
          );

          router.push("/dashboard");
        } else {
          // Create a completely new account.
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: `${window.location.origin}/dashboard`,
            },
          });

          if (error) throw error;

          if (data.session) {
            router.push("/dashboard");
          } else {
            setMessage(
              "Account created! Check your email to confirm your account before logging in.",
            );
          }
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.push("/dashboard");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.signInAnonymously();

      if (error) throw error;

      router.push("/dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F9F6] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold text-[#147D91]">TerraTrail</h1>

          <p className="mt-2 text-sm text-[#193B46]">
            Your world. Your journeys. Your story.
          </p>
        </div>

        <h2 className="mb-2 text-2xl font-bold text-[#193B46]">
          {mode === "login" ? "Welcome back!" : "Create your account"}
        </h2>

        <p className="mb-6 text-sm text-gray-500">
          {mode === "login"
            ? "Log in to continue your travel journey."
            : "Start recording the places that make your world special."}
        </p>

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#193B46]">
              Email address
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#147D91]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#193B46]">
              Password
            </label>

            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#147D91]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#147D91] px-4 py-3 font-bold text-white transition hover:bg-[#106779] disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Log In"
                : "Create Account"}
          </button>
        </form>

        <div className="my-5 text-center text-sm text-gray-500">
          {mode === "login"
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setMessage("");
            }}
            className="ml-2 font-bold text-[#147D91]"
          >
            {mode === "login" ? "Sign Up" : "Log In"}
          </button>
        </div>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>

          <div className="relative text-center">
            <span className="bg-white px-3 text-sm text-gray-400">OR</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGuestLogin}
          disabled={loading}
          className="w-full rounded-xl border-2 border-[#35B6A4] px-4 py-3 font-bold text-[#147D91] transition hover:bg-[#E9F5F1] disabled:opacity-60"
        >
          Continue as Guest
        </button>

        {message && (
          <p className="mt-5 rounded-xl bg-[#FFF4E8] p-3 text-sm text-[#8A5426]">
            {message}
          </p>
        )}
      </div>
    </main>
  );
}
