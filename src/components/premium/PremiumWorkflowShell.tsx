"use client";

import type { ReactNode } from "react";
import { PageContainer, PageHeader } from "@/components/ui/page";
import { PremiumVideoTutorial } from "@/components/premium/PremiumVideoTutorial";

export interface PremiumTrainingConfig {
  vimeoId?: string;
  title: string;
  description: string;
  iframeTitle?: string;
}

interface PremiumWorkflowShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  actions?: ReactNode;
  training?: PremiumTrainingConfig;
  tip?: ReactNode;
  className?: string;
}

/** Shared premium feature page chrome: header → optional training → tip → body. */
export function PremiumWorkflowShell({
  title,
  subtitle,
  children,
  actions,
  training,
  tip,
  className,
}: PremiumWorkflowShellProps) {
  return (
    <PageContainer className={className ?? "max-w-5xl gap-8 sm:gap-10"}>
      <PageHeader eyebrow="Premium" title={title} description={subtitle} actions={actions} />

      {training ? (
        <PremiumVideoTutorial
          vimeoId={training.vimeoId}
          title={training.title}
          description={training.description}
          iframeTitle={training.iframeTitle ?? training.title}
        />
      ) : null}

      {tip ? <p className="text-sm text-text-muted">{tip}</p> : null}

      {children}
    </PageContainer>
  );
}
