"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Eye, EyeOff, CheckCircle2, ShieldCheck, AlertTriangle, Mail } from "lucide-react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { brand } from "@/config/brand.config";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionValid, setSessionValid] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlError = urlParams.get("error");
    if (urlError) {
      setError(urlError === "auth_callback_failed" ? "Your reset link is invalid or has expired." : urlError);
      setSessionValid(false);
      return;
    }

    const checkSession = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setSessionValid(!!user);
    };

    void checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setSessionValid(true);
        setError(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
      } else {
        setSuccess(true);
        setTimeout(() => router.push("/dashboard"), 2000);
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const subtitle =
    sessionValid === null
      ? "Verifying your reset link..."
      : success
        ? "Redirecting you to the dashboard..."
        : sessionValid
          ? `Enter a new password for your ${brand.productName} account`
          : "Request a new reset link to continue";

  return (
    <AuthLayout subtitle={subtitle}>
      {sessionValid === null ? (
        <div className="flex flex-col items-center gap-4 py-8">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-text-secondary">Verifying your reset link...</p>
        </div>
      ) : success ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-5 py-4"
        >
          <div className="w-16 h-16 bg-green-500/10 border border-green-500/20 rounded-full flex items-center justify-center">
            <CheckCircle2 size={32} className="text-green-400" />
          </div>
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-sm text-text-primary font-semibold">Password updated</p>
            <p className="text-xs text-text-secondary">Redirecting you to the dashboard...</p>
          </div>
        </motion.div>
      ) : !sessionValid ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-5 py-4"
        >
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center">
            <AlertTriangle size={32} className="text-red-400" />
          </div>
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-sm text-text-primary font-semibold">Link Expired or Invalid</p>
            <p className="text-xs text-text-secondary leading-relaxed max-w-xs">
              {error || "This password reset link has expired or is invalid. Please request a new one."}
            </p>
          </div>
          <Link href="/forgot-password" className="btn-primary w-full mt-2 flex items-center justify-center gap-2">
            <Mail size={16} />
            Request New Reset Link
          </Link>
        </motion.div>
      ) : (
        <form onSubmit={handleUpdate} className="flex flex-col gap-5">
          {error && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-red-500/10 border border-red-500/20 p-4 rounded-sm flex items-center gap-3 text-red-400 text-sm"
            >
              <span>{error}</span>
            </motion.div>
          )}

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">New Password</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-accent transition-colors" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="input-base w-full pl-12 pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-accent transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Confirm Password</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-accent transition-colors" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="input-base w-full pl-12"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            <span className="flex items-center justify-center gap-2">
              {loading ? "Updating..." : (
                <>
                  <Lock size={18} />
                  Update Password
                </>
              )}
            </span>
          </button>
        </form>
      )}

      {sessionValid && !success ? (
        <div className="flex flex-col items-center gap-4 border-t border-border-dim pt-6">
          <Link href="/login" className="text-xs text-text-muted hover:text-accent transition-colors">
            Back to Login
          </Link>
        </div>
      ) : null}

      <div className="mt-2 flex items-center justify-center gap-1 text-[10px] text-text-muted">
        <ShieldCheck size={10} className="text-green-400" />
        <span>256-bit Encrypted</span>
      </div>
    </AuthLayout>
  );
}
