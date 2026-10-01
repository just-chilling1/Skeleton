"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, GraduationCap, Headphones, Lightbulb, Mail, Play, Sparkles, Video } from "lucide-react";
import { dashboardConfig } from "@/config/dashboard.config";
import { getFeatureMeta, isFeatureEnabled } from "@/config/features.config";
import { homeNav, premiumSectionLabel } from "@/config/navigation.config";
import { support } from "@/config/support.config";
import { trainingContent } from "@/config/training.config";
import { trainingProTips } from "@/config/training-content.config";
import { DopamineDashboard } from "@/features/dopamine/DopamineDashboard";
import { Card } from "@/components/ui/card";
import { PageContainer, PageHeader, SectionHeader } from "@/components/ui/page";
import { getVisiblePremiumNav, getVisibleWorkflowSteps } from "@/lib/features";
import { getNavIcon } from "@/lib/nav-icons";
import { supabase } from "@/lib/supabase";

type TrainingVideo = (typeof trainingContent.videos)[number];

function VideoBlock({ video }: { video: TrainingVideo }) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-border-dim px-5 py-4 sm:px-6">
        <h3 className="text-base font-semibold text-text-primary">{video.title}</h3>
      </div>
      <div className="relative aspect-video bg-page">
        {video.id ? (
          <iframe
            src={`https://player.vimeo.com/video/${video.id}?badge=0&autopause=0`}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            title={video.title}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 border border-dashed border-border-dim text-text-muted">
            <Video size={28} aria-hidden />
            <span className="px-4 text-center text-xs">Add a Vimeo ID in training.config.ts</span>
          </div>
        )}
      </div>
      <p className="px-5 py-4 text-sm leading-relaxed text-text-secondary sm:px-6">{video.description}</p>
    </Card>
  );
}

function TipsCard() {
  const tips = trainingProTips;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (tips.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % tips.length);
    }, 12000);
    return () => window.clearInterval(timer);
  }, [tips.length]);

  const tip = tips[index];
  if (!tip) return null;

  return (
    <Card>
      <div className="flex items-center gap-3 border-b border-border-dim pb-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-accent">
          <Lightbulb size={18} aria-hidden />
        </span>
        <p className="font-semibold text-text-primary">{tip.title}</p>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-text-secondary">{tip.text}</p>
    </Card>
  );
}

function PremiumCard() {
  const items = getVisiblePremiumNav();
  if (items.length === 0) return null;

  return (
    <Card className="flex flex-col gap-3">
      <p className="flex items-center gap-2 text-sm font-semibold text-text-primary">
        <Sparkles size={14} className="text-accent" aria-hidden />
        {premiumSectionLabel}
      </p>
      <ul className="flex flex-col gap-2">
        {items.map((item) => {
          const Icon = getNavIcon(item.icon);
          const description = item.feature ? getFeatureMeta(item.feature)?.description : undefined;
          return (
            <li key={item.path}>
              <Link
                href={item.path}
                className="flex items-center gap-2.5 rounded-lg border border-border-dim p-2.5 transition-colors hover:border-accent/40"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-accent">
                  <Icon size={14} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-text-primary">{item.label}</span>
                  {description ? (
                    <span className="block truncate text-xs text-text-secondary">{description}</span>
                  ) : null}
                </span>
                <ArrowRight size={14} className="shrink-0 text-accent" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export default function DashboardPage() {
  const workflowSteps = getVisibleWorkflowSteps();
  const firstStep = workflowSteps[0];
  const hasWorkflow = isFeatureEnabled("core-workflow");
  const hasTraining = isFeatureEnabled("training");
  const videos = trainingContent.videos;
  const [featured, ...rest] = videos;
  const [firstName, setFirstName] = useState("");
  const contactHref = support.contactUrl || `mailto:${support.email}`;

  useEffect(() => {
    let cancelled = false;
    void supabase.auth
      .getUser()
      .then(({ data }) => {
        if (cancelled || !data.user) return;
        const metaName = data.user.user_metadata?.full_name as string | undefined;
        const name = metaName?.split(" ")[0] || data.user.email?.split("@")[0] || "";
        if (name) setFirstName(name);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const title = firstName ? `${dashboardConfig.pageTitle}, ${firstName}` : dashboardConfig.pageTitle;

  return (
    <PageContainer className="max-w-none">
      <PageHeader
        eyebrow={homeNav.label}
        title={title}
        description={hasWorkflow ? dashboardConfig.workflowDescription : dashboardConfig.trainingOnlyDescription}
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-5 lg:gap-6">
          <section className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border-dim bg-brand-tint text-accent">
                <Play size={18} aria-hidden />
              </span>
              <SectionHeader title="Start here" />
            </div>
            {featured ? <VideoBlock video={featured} /> : null}
          </section>

          {rest.map((video) => (
            <VideoBlock key={video.title} video={video} />
          ))}

          <section className="flex flex-col gap-3">
            {firstStep ? (
              <Link href={firstStep.path} className="btn-primary min-h-12 w-full">
                Start workflow
                <ArrowRight size={18} aria-hidden />
              </Link>
            ) : null}
            {hasTraining ? (
              <Link href="/training" className={`${firstStep ? "btn-secondary" : "btn-primary"} min-h-12 w-full`}>
                <GraduationCap size={18} aria-hidden />
                Training
              </Link>
            ) : null}
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-5 xl:sticky xl:top-8 xl:self-start">
          <Card className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-accent">
                <Headphones size={18} aria-hidden />
              </span>
              <div className="min-w-0">
                <h2 className="font-semibold text-text-primary">{support.headline}</h2>
                <p className="mt-1 text-sm leading-relaxed text-text-secondary">{support.subcopy}</p>
              </div>
            </div>
            <a href={contactHref} className="btn-primary w-full">
              <Mail size={18} aria-hidden />
              {support.ctaLabel}
            </a>
          </Card>
          <TipsCard />
          <PremiumCard />
        </aside>
      </div>

      <Card className="flex flex-col gap-4 border-dashed border-accent/30">
        <div className="flex items-center gap-3">
          <Sparkles className="shrink-0 text-accent" size={20} aria-hidden />
          <span className="font-bold text-text-primary">Developer setup checklist</span>
        </div>
        <ul className="flex flex-col gap-3">
          {dashboardConfig.setupSteps.map((step) => (
            <li key={step.title} className="flex gap-3 text-sm">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />
              <div>
                <p className="font-medium text-text-primary">{step.title}</p>
                <p className="leading-relaxed text-text-secondary">{step.body}</p>
                {"href" in step && step.href ? (
                  <Link href={step.href} className="mt-1 inline-block text-xs font-medium text-accent hover:underline">
                    Open page →
                  </Link>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
        <p className="text-xs text-text-muted">{dashboardConfig.setupFooter}</p>
      </Card>

      {isFeatureEnabled("dopamine") ? <DopamineDashboard /> : null}
    </PageContainer>
  );
}
