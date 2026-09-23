"use client";

import type { ReactNode } from "react";
import { brand } from "@/config/brand.config";

export function B2BPage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex w-full flex-col gap-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
        <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-3xl text-text-secondary">{description}</p>
        <p className="mt-2 text-xs text-text-muted">{brand.productName} outreach workspace</p>
      </header>
      {children}
    </div>
  );
}

export function B2BCard({
  title,
  description,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card-base ${className}`}>
      {title ? (
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
          {description ? <p className="mt-1 text-sm text-text-secondary">{description}</p> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-red-300">
      {message}
    </p>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="rounded-lg border border-dashed border-border-dim p-10 text-center text-sm text-text-muted">{children}</div>;
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
