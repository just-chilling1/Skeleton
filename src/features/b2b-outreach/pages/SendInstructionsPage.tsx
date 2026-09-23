"use client";

import { AlertTriangle, CheckCircle2, Clock3, ShieldCheck } from "lucide-react";
import { B2BCard, B2BPage } from "../components/B2BPrimitives";

export default function SendInstructionsPage() {
  return (
    <B2BPage eyebrow="Sending guide" title="How to Send" description="Use a steady, permission-aware process when moving prepared outreach into your own email provider.">
      <B2BCard title="Before you send">
        <div className="grid gap-3 md:grid-cols-2">
          {["Use your real name and contact details.", "Confirm the recipient and business context.", "Include a clear opt-out path.", "Remove claims you cannot substantiate."].map((item) => <p key={item} className="flex items-start gap-2 rounded-lg border border-emerald-400/15 bg-emerald-400/5 p-3 text-sm text-text-secondary"><CheckCircle2 className="mt-0.5 shrink-0 text-emerald-300" size={16} />{item}</p>)}
        </div>
      </B2BCard>
      <B2BCard title="Copy, paste, send">
        <ol className="space-y-3">{["Open Saved Emails and choose a message.", "Copy the complete email, including the subject.", "Open Gmail, Outlook, or your normal provider.", "Paste, personalize, double-check, and send."].map((item, index) => <li key={item} className="flex items-center gap-3 rounded-lg border border-border-dim p-3 text-sm text-text-secondary"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-tint text-xs font-bold text-accent">{index + 1}</span>{item}</li>)}</ol>
      </B2BCard>
      <div className="grid gap-6 md:grid-cols-2">
        <B2BCard title="Start slowly"><p className="flex items-start gap-3 text-sm leading-relaxed text-text-secondary"><Clock3 className="mt-0.5 shrink-0 text-accent" size={18} />Begin with a small daily batch and leave enough time to review each message. Increase volume only when your account and recipients support it.</p></B2BCard>
        <B2BCard title="Stay compliant"><p className="flex items-start gap-3 text-sm leading-relaxed text-text-secondary"><AlertTriangle className="mt-0.5 shrink-0 text-amber-300" size={18} />Do not send misleading subjects, ignore opt-outs, or target personal addresses without a lawful basis.</p><p className="mt-3 flex items-center gap-2 text-xs text-text-muted"><ShieldCheck size={14} />Sending remains manual and under your control.</p></B2BCard>
      </div>
    </B2BPage>
  );
}
