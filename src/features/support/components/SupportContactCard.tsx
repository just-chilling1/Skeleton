"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Headphones, Mail } from "lucide-react";
import { support } from "@/config/support.config";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/field";
import { cn } from "@/lib/cn";

type SupportContactCardProps = {
  initialEmail?: string;
  /** Compact chrome for floating auth/support panels */
  embedded?: boolean;
  className?: string;
};

export function SupportContactCard({
  initialEmail = "",
  embedded = false,
  className,
}: SupportContactCardProps) {
  const [email, setEmail] = useState(initialEmail);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialEmail) setEmail(initialEmail);
  }, [initialEmail]);

  const contactHref = `mailto:${support.email}`;
  const emailId = embedded ? "support-email-embedded" : "support-email";
  const messageId = embedded ? "support-message-embedded" : "support-message";

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    if (!trimmedEmail || !trimmedMessage) {
      setError("Enter your email and a message.");
      return;
    }

    const subject = encodeURIComponent(`${support.formTitle} request`);
    const body = encodeURIComponent(`From: ${trimmedEmail}\n\n${trimmedMessage}`);
    window.location.href = `mailto:${support.email}?subject=${subject}&body=${body}`;
  };

  const body = (
    <>
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-tint text-accent">
          <Headphones size={18} aria-hidden />
        </span>
        <h2 className="brand-font text-lg font-semibold text-text-primary">{support.formTitle}</h2>
      </div>

      {!embedded ? <div className="h-px w-full bg-border-dim" /> : null}

      <p className="text-sm leading-relaxed text-text-secondary">
        {support.replyTimePrefix}{" "}
        <strong className="font-semibold text-text-primary">{support.replyTimeHighlight}</strong>{" "}
        {support.replyTimeSuffix}
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField label={support.emailLabel} htmlFor={emailId}>
          <Input
            id={emailId}
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={support.emailPlaceholder}
            autoComplete="email"
          />
        </FormField>

        <FormField label={support.messageLabel} htmlFor={messageId}>
          <textarea
            id={messageId}
            required
            rows={embedded ? 3 : 4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={support.messagePlaceholder}
            className="input-base min-h-24 w-full resize-y"
          />
        </FormField>

        <div className="rounded-xl border border-accent/20 bg-brand-tint px-3 py-2.5 text-xs leading-relaxed text-text-secondary">
          <strong className="font-semibold text-text-primary">Please note:</strong> {support.noteText}
        </div>

        {error ? (
          <p className="text-sm text-error" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" className="w-full">
          {support.submitLabel}
        </Button>
      </form>

      <div className="rounded-xl border border-border-dim px-3 py-3">
        <div className="flex items-start gap-2.5">
          <Mail size={16} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
          <div className="min-w-0">
            <p className="text-xs text-text-secondary">{support.fallbackLabel}</p>
            <a
              href={contactHref}
              className="mt-1 block truncate text-sm font-medium text-accent hover:underline"
            >
              {support.email}
            </a>
          </div>
        </div>
      </div>
    </>
  );

  if (embedded) {
    return <div className={cn("flex min-w-0 flex-col gap-4", className)}>{body}</div>;
  }

  return <Card className={cn("flex flex-col gap-4 p-5", className)}>{body}</Card>;
}
