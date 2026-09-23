"use client";

import Link from "next/link";
import { Clipboard, Mail, MousePointerClick, Send, ShieldCheck } from "lucide-react";
import { B2BCard, B2BPage } from "../components/B2BPrimitives";

export default function CopyPastePage() {
  return (
    <B2BPage eyebrow="Quick start" title="Copy and Paste Outreach" description="The fastest path from a saved lead to a real conversation is simple: review the email, copy it, and send it from your own inbox.">
      <B2BCard title="Your four-step loop">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            [MousePointerClick, "Choose a lead", "Find a prospect in your lead list."],
            [Mail, "Build an email", "Select an offer and generate a draft."],
            [Clipboard, "Copy the draft", "Review every detail, then copy it."],
            [Send, "Send yourself", "Paste into Gmail, Outlook, or another provider."],
          ].map(([Icon, title, description]) => {
            const StepIcon = Icon as typeof Clipboard;
            return <div key={title as string} className="rounded-lg border border-border-dim p-4"><StepIcon className="mb-3 text-accent" size={21} /><h2 className="font-semibold text-text-primary">{title as string}</h2><p className="mt-2 text-sm text-text-secondary">{description as string}</p></div>;
          })}
        </div>
      </B2BCard>
      <div className="flex flex-wrap gap-3"><Link href="/leads" className="btn-primary">Find customers</Link><Link href="/saved-emails" className="btn-secondary">Open saved emails</Link></div>
      <B2BCard title="Keep control of sending">
        <p className="flex items-start gap-3 text-sm leading-relaxed text-text-secondary"><ShieldCheck className="mt-0.5 shrink-0 text-emerald-300" size={18} />This workspace prepares copy but never sends email on your behalf. Check the recipient, personalization, opt-out language, and claims before sending.</p>
      </B2BCard>
    </B2BPage>
  );
}
