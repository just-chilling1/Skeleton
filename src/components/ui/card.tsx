import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "interactive";
};

export function Card({ variant = "default", className, ...props }: CardProps) {
  return <div className={cn(variant === "interactive" ? "card-interactive" : "card-base", className)} {...props} />;
}

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("inline-flex rounded-full bg-brand-tint px-2 py-1 text-xs font-semibold text-accent", className)}
      {...props}
    />
  );
}

const alertTones = {
  info: "border-border-dim text-text-secondary",
  success: "border-success/40 text-success",
  error: "border-error/40 text-error",
} as const;

export function Alert({
  tone = "info",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { tone?: keyof typeof alertTones }) {
  return <div role="alert" className={cn("rounded-xl border px-4 py-3 text-sm", alertTones[tone], className)} {...props} />;
}

export function EmptyState({
  title,
  icon,
  children,
  className,
}: {
  title: string;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("card-base flex flex-col items-center gap-3 py-12 text-center text-text-muted", className)}>
      {icon}
      <p>{title}</p>
      {children}
    </div>
  );
}
