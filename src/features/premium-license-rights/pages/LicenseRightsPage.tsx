"use client";

import { FormEvent, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  LayoutTemplate,
  Loader2,
  Lock,
  Mail,
  Palette,
  Scale,
  Send,
  Tag,
} from "lucide-react";
import { clsx } from "clsx";
import { PremiumWorkflowShell } from "@/components/premium/PremiumWorkflowShell";
import { brand } from "@/config/brand.config";
import { support } from "@/config/support.config";
import { supabase } from "@/lib/supabase";
import { storageKeys } from "@/lib/storage-keys";
import {
  EDITION_CONTENTS,
  type EditionContent,
  type EditionIconId,
} from "@/features/premium-license-rights/lib/edition-contents";

const REQUEST_SUBJECT = "License Rights";
const DEFAULT_MESSAGE = `I would like to request reseller license rights for ${brand.productName}.`;

const EDITION_ICONS: Record<EditionIconId, typeof Scale> = {
  scale: Scale,
  palette: Palette,
  layout: LayoutTemplate,
  book: BookOpen,
};

function EditionContentCard({ item, index }: { item: EditionContent; index: number }) {
  const Icon = EDITION_ICONS[item.icon];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08 * index, duration: 0.35 }}
      className="rounded-xl border border-accent/25 bg-page/50 p-4 transition-colors hover:border-accent/40 sm:p-5"
    >
      <div className="flex items-start gap-4">
        <div className="relative shrink-0">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
            <Icon size={20} aria-hidden />
          </div>
          <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-accent/30 bg-page text-accent">
            <Lock size={10} aria-hidden />
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-text-primary">{item.title}</h3>
            <span className="rounded-full border border-accent/30 bg-page/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
              Locked
            </span>
          </div>
          <p className="text-xs leading-relaxed text-text-secondary">{item.description}</p>
        </div>
      </div>
    </motion.div>
  );
}

export default function LicenseRightsPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (user?.email) setEmail(user.email);
      if (user?.id) {
        setUserId(user.id);
        try {
          const raw = localStorage.getItem(storageKeys.licenseRightsRequest(user.id));
          if (raw) {
            const parsed = JSON.parse(raw) as { email?: string };
            if (parsed.email) setPendingEmail(parsed.email);
          }
        } catch {
          /* ignore */
        }
      }
      setReady(true);
    })();
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/premium/license-rights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: email.split("@")[0] || "Member", email, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit request.");
      if (userId) {
        localStorage.setItem(
          storageKeys.licenseRightsRequest(userId),
          JSON.stringify({ email, submittedAt: new Date().toISOString() })
        );
      }
      setPendingEmail(email);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit request.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (userId) localStorage.removeItem(storageKeys.licenseRightsRequest(userId));
    setPendingEmail(null);
    setError(null);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(support.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <PremiumWorkflowShell
      title="Reseller & License Rights"
      subtitle={`Request activation from support — your ticket is filed as "${REQUEST_SUBJECT}".`}
      tip={
        <>
          Tip: Sell {brand.productName} under your own brand after activation — submit one request
          below.
        </>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            label: "Edition status",
            value: pendingEmail ? "Pending review" : "Not activated",
            icon: pendingEmail ? Clock : Lock,
          },
          { label: "Ticket subject", value: REQUEST_SUBJECT, icon: Tag },
          { label: "Typical reply", value: "2–48 hours", icon: Clock },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * index }}
            className="glass-card p-4 sm:p-5"
          >
            <div className="mb-2 flex items-center gap-2">
              <stat.icon className="h-4 w-4 text-accent" aria-hidden />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                {stat.label}
              </span>
            </div>
            <p className="text-lg font-semibold text-text-primary">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <div className="glass-card space-y-4 p-5 sm:p-6">
            <div>
              <p className="text-sm font-semibold text-text-primary">Request activation</p>
              <p className="mt-1 text-xs text-text-muted">
                We send your message to support with the title &quot;{REQUEST_SUBJECT}&quot;.
              </p>
            </div>

            {!ready ? (
              <div className="space-y-4" aria-hidden>
                <div className="h-12 animate-pulse rounded-xl bg-page/60" />
                <div className="h-36 animate-pulse rounded-xl bg-page/60" />
                <div className="h-11 animate-pulse rounded-xl bg-page/60" />
              </div>
            ) : pendingEmail ? (
              <div className="space-y-6 rounded-xl border border-accent/25 bg-accent/5 p-6 text-center sm:p-8">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
                  <CheckCircle2 className="h-6 w-6" aria-hidden />
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-400">
                  <Clock size={12} aria-hidden />
                  Awaiting team activation
                </span>
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-text-primary">Request received</h3>
                  <p className="text-sm text-text-secondary">
                    We&apos;ll reply to <span className="font-medium text-text-primary">{pendingEmail}</span>{" "}
                    when your reseller license is activated. We usually respond within about 2 hours —
                    during busy periods, please allow 24–48 hours.
                  </p>
                </div>
                <button type="button" onClick={handleReset} className="btn-secondary mx-auto">
                  Send another request
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-4">
                <label className="block text-sm text-text-secondary">
                  Your email
                  <input
                    className="input-base mt-2 w-full"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    disabled={loading}
                  />
                </label>
                <label className="block text-sm text-text-secondary">
                  Your message
                  <textarea
                    className="input-base mt-2 min-h-36 w-full resize-y"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    disabled={loading}
                  />
                </label>
                {error ? <p className="text-sm text-red-400">{error}</p> : null}
                <button type="submit" className="btn-primary min-h-[46px] w-full" disabled={loading}>
                  {loading ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      Send License Rights request
                    </span>
                  )}
                </button>

                <div className="flex gap-3 rounded-xl border border-border-dim bg-page/50 px-3 py-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-text-secondary" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-snug text-text-secondary">
                      Form not working? Copy our support email:
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyEmail()}
                        className="break-all text-left text-sm font-medium text-accent hover:underline"
                      >
                        {support.email}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopyEmail()}
                        className={clsx(
                          "inline-flex items-center gap-1 rounded-md border border-border-dim bg-surface px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-text-secondary transition-colors hover:border-accent hover:text-accent"
                        )}
                      >
                        {copiedEmail ? (
                          <>
                            <Check size={12} aria-hidden />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy size={12} aria-hidden />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="xl:col-span-5">
          <div className="glass-card h-full space-y-4 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                <Lock size={18} aria-hidden />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-text-primary">What you unlock</h2>
                <p className="text-sm text-text-secondary">
                  {EDITION_CONTENTS.length} deliverables included after activation
                </p>
              </div>
            </div>
            <div className="space-y-3">
              {EDITION_CONTENTS.map((item, index) => (
                <EditionContentCard key={item.id} item={item} index={index} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </PremiumWorkflowShell>
  );
}
