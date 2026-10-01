import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex w-full max-w-3xl flex-col gap-8 sm:gap-10", className)}>{children}</div>;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{eyebrow}</p> : null}
        <h1 className="brand-font text-2xl tracking-tight text-text-primary sm:text-3xl lg:text-4xl">{title}</h1>
        {description ? <p className="mt-2 text-base leading-relaxed text-text-secondary sm:text-lg">{description}</p> : null}
      </div>
      {actions}
    </header>
  );
}

export function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
      {description ? <p className="text-sm text-text-secondary">{description}</p> : null}
    </div>
  );
}
