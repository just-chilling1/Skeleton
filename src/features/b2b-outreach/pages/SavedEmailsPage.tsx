"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, Mail, Trash2 } from "lucide-react";
import { B2BCard, B2BPage, EmptyState, ErrorMessage, formatDate } from "../components/B2BPrimitives";
import type { EmailTemplate } from "../lib/types";

export default function SavedEmailsPage() {
  const [emails, setEmails] = useState<EmailTemplate[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/saved-emails")
      .then(async (response) => {
        const data = (await response.json()) as { emails?: EmailTemplate[]; error?: string };
        if (!response.ok) throw new Error(data.error ?? "Could not load saved emails.");
        if (!cancelled) setEmails(data.emails ?? []);
      })
      .catch((caught) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : "Could not load saved emails.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function copy(value: string, id: string) {
    void navigator.clipboard.writeText(value);
    setCopied(id);
    window.setTimeout(() => setCopied(""), 1600);
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this saved email?")) return;
    const response = await fetch(`/api/saved-emails?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (response.ok) setEmails((current) => current.filter((email) => email.id !== id));
    else setError("Could not delete this email.");
  }

  return (
    <B2BPage eyebrow="Email archive" title="Saved Emails" description="Keep your approved outreach in one place, then copy it into the email provider you already use.">
      {error ? <ErrorMessage message={error} /> : null}
      <B2BCard title={`Archive (${emails.length})`}>
        {emails.length === 0 ? <EmptyState><Mail className="mx-auto mb-3" size={28} />No saved emails yet. Generate one in Email Builder.</EmptyState> : (
          <div className="space-y-3">
            {emails.map((email) => {
              const open = expanded === email.id;
              return <article key={email.id} className="rounded-lg border border-border-dim bg-page/40">
                <button type="button" onClick={() => setExpanded(open ? null : email.id)} className="flex w-full items-center justify-between gap-3 p-4 text-left">
                  <span className="min-w-0"><strong className="block truncate text-text-primary">{email.subject}</strong><span className="mt-1 block text-xs text-text-muted">{email.lead?.business_name ?? "Lead removed"} · {formatDate(email.created_at)}</span></span>
                  {open ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                </button>
                {open ? <div className="space-y-4 border-t border-border-dim p-4">
                  <div><div className="mb-2 flex justify-between text-xs uppercase tracking-wider text-text-muted"><span>Subject</span><button type="button" onClick={() => copy(email.subject, `${email.id}-subject`)} className="btn-ghost px-2 py-1">{copied === `${email.id}-subject` ? <Check size={13} /> : <Copy size={13} />} Copy</button></div><p className="rounded-lg bg-page p-3 text-sm text-text-secondary">{email.subject}</p></div>
                  <div><div className="mb-2 flex justify-between text-xs uppercase tracking-wider text-text-muted"><span>Body</span><button type="button" onClick={() => copy(email.body, `${email.id}-body`)} className="btn-ghost px-2 py-1">{copied === `${email.id}-body` ? <Check size={13} /> : <Copy size={13} />} Copy</button></div><p className="max-h-80 overflow-y-auto whitespace-pre-wrap rounded-lg bg-page p-3 text-sm leading-relaxed text-text-secondary">{email.body}</p></div>
                  {email.follow_up ? <div><div className="mb-2 text-xs uppercase tracking-wider text-text-muted">Follow-up</div><p className="whitespace-pre-wrap rounded-lg bg-page p-3 text-sm text-text-secondary">{email.follow_up}</p></div> : null}
                  <div className="flex flex-wrap gap-2 border-t border-border-dim pt-3"><button type="button" onClick={() => copy(`To: ${email.lead?.email ?? ""}\nSubject: ${email.subject}\n\n${email.body}`, `${email.id}-all`)} className="btn-secondary text-sm"><Mail size={14} /> {copied === `${email.id}-all` ? "Copied" : "Copy complete email"}</button><button type="button" onClick={() => void remove(email.id)} className="btn-ghost text-sm text-red-300"><Trash2 size={14} /> Delete</button></div>
                </div> : null}
              </article>;
            })}
          </div>
        )}
      </B2BCard>
    </B2BPage>
  );
}
