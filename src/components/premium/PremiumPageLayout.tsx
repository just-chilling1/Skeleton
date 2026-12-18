"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { clsx } from "clsx";
import { PageContainer, PageHeader } from "@/components/ui/page";

interface PremiumPageLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  actions?: ReactNode;
  className?: string;
  animate?: boolean;
}

export function PremiumPageLayout({
  title,
  subtitle,
  children,
  footer,
  actions,
  className,
  animate = true,
}: PremiumPageLayoutProps) {
  const content = (
    <PageContainer className={clsx("max-w-5xl gap-8 sm:gap-10", className)}>
      <PageHeader eyebrow="Premium" title={title} description={subtitle} actions={actions} />
      {children}
      {footer}
    </PageContainer>
  );

  if (!animate) return content;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      {content}
    </motion.div>
  );
}
