"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  Check,
  Mail,
  KeyRound,
  Clock,
  AlertCircle,
} from "lucide-react";
import { clsx } from "clsx";
import { PremiumWorkflowShell } from "@/components/premium/PremiumWorkflowShell";
import { brand } from "@/config/brand.config";
import { supabase } from "@/lib/supabase";

function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days < 14) return days === 1 ? "1 day ago" : `${days} days ago`;
  try {
    return new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" });
  } catch {
    return iso;
  }
}

export default function ProtectorPage() {
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [lastSignIn, setLastSignIn] = useState<string | undefined>();
  const [emailConfirmed, setEmailConfirmed] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [isHttps, setIsHttps] = useState(true);
  const [resendState, setResendState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [resendError, setResendError] = useState<string | null>(null);

  useEffect(() => {
    setIsHttps(typeof window !== "undefined" ? window.location.protocol === "https:" : true);

    void (async () => {
      const [{ data: userData }, { data: sessionData }] = await Promise.all([
        supabase.auth.getUser(),
        supabase.auth.getSession(),
      ]);
      const user = userData.user ?? sessionData.session?.user ?? null;
      if (user?.email) setUserEmail(user.email);
      setLastSignIn(user?.last_sign_in_at ?? undefined);
      setEmailConfirmed(Boolean(user?.email_confirmed_at));
      setHasSession(Boolean(sessionData.session));
      setLoading(false);
    })();
  }, []);

  const checks = useMemo(
    () => [
      {
        label: emailConfirmed ? "Email confirmed" : "Email not confirmed",
        description: emailConfirmed
          ? "Your email address is verified on this account."
          : "Confirm your email to keep account recovery options working.",
        ok: emailConfirmed,
        icon: Mail,
      },
      {
        label: hasSession ? "Session active" : "No active session",
        description: hasSession
          ? "You are signed in with a valid auth session."
          : "Sign in again to restore your session.",
        ok: hasSession,
        icon: KeyRound,
      },
      {
        label: isHttps ? "Secure connection (HTTPS)" : "Insecure connection",
        description: isHttps
          ? "This page is served over HTTPS."
          : "You are not on HTTPS — use the production app URL.",
        ok: isHttps,
        icon: Lock,
      },
    ],
    [emailConfirmed, hasSession, isHttps]
  );

  const healthy = emailConfirmed && hasSession && isHttps;

  const resendConfirmation = async () => {
    if (!userEmail) {
      setResendError("Sign in to resend a confirmation email.");
      setResendState("error");
      return;
    }
    setResendState("sending");
    setResendError(null);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: userEmail,
    });
    if (error) {
      setResendError(error.message);
      setResendState("error");
      return;
    }
    setResendState("sent");
  };

  if (loading) {
    return (
      <PremiumWorkflowShell
        title="Cyber Protection"
        subtitle={`Real account status for your ${brand.productName} membership.`}
      >
        <p className="text-sm text-text-muted">Loading account status…</p>
      </PremiumWorkflowShell>
    );
  }

  return (
    <PremiumWorkflowShell
      title="Cyber Protection"
      subtitle={`Real account status for your ${brand.productName} membership — no fake security scores.`}
      tip={
        <>
          Tip: Confirm your email and keep sessions signed in on trusted devices. Reset your password
          anytime from the account panel.
        </>
      }
    >
      <div className="glass-card space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-text-primary">Account status</p>
            <p className="mt-1 text-xs text-text-muted">
              Facts from your {brand.productName} session.
            </p>
          </div>
          <div
            className={clsx(
              "flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3",
              healthy ? "border-green-500/20 bg-green-500/10" : "border-amber-500/25 bg-amber-500/10"
            )}
          >
            {healthy ? (
              <ShieldCheck className="h-4 w-4 text-green-400" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-400" />
            )}
            <span
              className={clsx(
                "text-sm font-semibold uppercase tracking-wider",
                healthy ? "text-green-400" : "text-amber-400"
              )}
            >
              {healthy ? "Account healthy" : "Action recommended"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Email",
              value: emailConfirmed ? "Confirmed" : "Unconfirmed",
              icon: Mail,
              color: emailConfirmed ? "text-green-400" : "text-amber-400",
            },
            {
              label: "Session",
              value: hasSession ? "Active" : "None",
              icon: KeyRound,
              color: hasSession ? "text-green-400" : "text-amber-400",
            },
            {
              label: "Last sign-in",
              value: formatRelativeTime(lastSignIn),
              icon: Clock,
              color: "text-text-secondary",
            },
            {
              label: "Connection",
              value: isHttps ? "HTTPS" : "HTTP",
              icon: Lock,
              color: isHttps ? "text-green-400" : "text-amber-400",
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-xl border border-border-dim bg-page/60 p-5"
            >
              <div className="mb-3 flex items-center gap-3">
                <stat.icon className={clsx("h-5 w-5", stat.color)} />
                <span className="text-[13px] font-medium uppercase tracking-wider text-text-muted">
                  {stat.label}
                </span>
              </div>
              <div className="truncate text-xl font-semibold text-text-primary">{stat.value}</div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <h2 className="text-lg font-semibold text-text-primary">Status checks</h2>
          <div className="space-y-3">
            {checks.map((check, i) => (
              <motion.div
                key={check.label}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.05 }}
                className="glass-card p-4"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={clsx(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                      check.ok
                        ? "border-green-500/20 bg-green-500/10"
                        : "border-amber-500/25 bg-amber-500/10"
                    )}
                  >
                    <check.icon
                      className={clsx("h-5 w-5", check.ok ? "text-green-400" : "text-amber-400")}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-text-primary">{check.label}</h3>
                    <p className="text-xs text-text-muted">{check.description}</p>
                  </div>
                  <span
                    className={clsx(
                      "inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wider",
                      check.ok ? "text-green-400" : "text-amber-400"
                    )}
                  >
                    {check.ok ? (
                      <>
                        <Check size={14} strokeWidth={2.5} aria-hidden />
                        Checked
                      </>
                    ) : (
                      "Review"
                    )}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          {!emailConfirmed ? (
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4">
              <p className="text-sm text-text-primary">Confirm your email</p>
              <p className="mt-1 text-xs text-text-muted">
                {userEmail
                  ? `We’ll resend a confirmation link to ${userEmail}.`
                  : "Sign in so we can send a confirmation link to your inbox."}
              </p>
              {resendError ? <p className="mt-2 text-xs text-red-400">{resendError}</p> : null}
              {userEmail ? (
                <button
                  type="button"
                  disabled={resendState === "sending" || resendState === "sent"}
                  onClick={() => void resendConfirmation()}
                  className="btn-primary mt-3 inline-flex text-sm disabled:opacity-50"
                >
                  {resendState === "sending"
                    ? "Sending…"
                    : resendState === "sent"
                      ? "Sent — check inbox"
                      : resendState === "error"
                        ? "Try again"
                        : "Resend confirmation"}
                </button>
              ) : (
                <Link href="/login" className="btn-primary mt-3 inline-flex text-sm">
                  Sign in
                </Link>
              )}
            </div>
          ) : null}
        </div>

        <div className="space-y-4">
          <div className="glass-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-text-primary">Account</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-border-dim py-2">
                <span className="text-xs text-text-muted">Email</span>
                <span className="ml-4 truncate text-xs font-medium text-text-primary">
                  {userEmail || "—"}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-border-dim py-2">
                <span className="text-xs text-text-muted">Membership</span>
                <span className="text-xs font-medium text-green-400">Active</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-xs text-text-muted">Last sign-in</span>
                <span className="text-xs font-medium text-text-primary">
                  {formatRelativeTime(lastSignIn)}
                </span>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Link href="/forgot-password" className="btn-secondary text-center text-sm">
                Reset password
              </Link>
              <Link href="/license-rights" className="btn-secondary text-center text-sm">
                Reseller & License Rights
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PremiumWorkflowShell>
  );
}
