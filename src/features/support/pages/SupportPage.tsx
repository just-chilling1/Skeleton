"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  FileText,
  HelpCircle,
  Mail,
  Shield,
  Star,
} from "lucide-react";
import { faqConfig } from "@/config/faq.config";
import { support } from "@/config/support.config";
import { SupportContactCard } from "@/features/support/components/SupportContactCard";
import { Card } from "@/components/ui/card";
import { PageContainer, PageHeader } from "@/components/ui/page";
import { cn } from "@/lib/cn";

const STAT_ICONS = {
  clock: Clock,
  star: Star,
  shield: Shield,
} as const;

const faqItems = faqConfig.sections.flatMap((section) => section.items);

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

function SupportStatCards() {
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {support.stats.map((stat, index) => {
        const Icon = STAT_ICONS[stat.icon as keyof typeof STAT_ICONS] ?? Star;
        const isPrimary = index === 0;

        return (
          <li
            key={stat.label}
            className={cn(
              "flex items-start gap-3 rounded-xl border p-4 text-sm transition-colors",
              isPrimary
                ? "border-accent/30 bg-brand-tint text-text-primary"
                : "border-border-dim bg-page/60 text-text-secondary"
            )}
          >
            <div
              className={cn(
                "flex shrink-0 items-center justify-center rounded-lg bg-brand-tint",
                isPrimary ? "h-10 w-10" : "h-9 w-9"
              )}
            >
              <Icon
                size={isPrimary ? 20 : 17}
                className={cn(isPrimary ? "text-accent" : "text-text-muted")}
                aria-hidden
              />
            </div>
            <span className={cn("min-w-0 leading-snug", isPrimary && "font-medium")}>
              {isPrimary ? (
                <>
                  <span className="mb-0.5 block text-[13px] font-medium uppercase tracking-wide text-text-muted">
                    {stat.label}
                  </span>
                  {"highlight" in stat && stat.highlight ? (
                    <span className={cn("text-base font-medium", stat.highlightClass ?? "text-accent")}>
                      {stat.highlight}
                    </span>
                  ) : null}
                </>
              ) : (
                <span className="font-medium text-text-primary">{stat.label}</span>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function SupportChannelCards() {
  const helpCenterUrl = support.helpCenterUrl?.trim();

  return (
    <div className="grid max-w-2xl grid-cols-1 gap-4 md:grid-cols-2">
      <a href={`mailto:${support.email}`} className="group">
        <div className="card-base flex h-full items-center gap-4 transition-colors hover:border-success/30 hover:bg-success/5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-success/20 bg-success/10 transition-colors group-hover:bg-success/15">
            <Mail className="h-6 w-6 text-success" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="mb-0.5 text-base font-semibold text-text-primary">Email Support</h3>
            <p className="truncate text-sm text-text-muted">{support.email}</p>
          </div>
          <ExternalLink className="h-5 w-5 shrink-0 text-text-muted transition-colors group-hover:text-success" aria-hidden />
        </div>
      </a>

      {helpCenterUrl ? (
        <a href={helpCenterUrl} target="_blank" rel="noopener noreferrer" className="group">
          <div className="card-base flex h-full items-center gap-4 transition-colors hover:border-success/30 hover:bg-success/5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-success/20 bg-success/10 transition-colors group-hover:bg-success/15">
              <BookOpen className="h-6 w-6 text-success" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="mb-0.5 text-base font-semibold text-text-primary">Help Center</h3>
              <p className="truncate text-sm text-text-muted">
                {support.ctaLabel || "Browse articles and track tickets"}
              </p>
            </div>
            <ExternalLink className="h-5 w-5 shrink-0 text-text-muted transition-colors group-hover:text-success" aria-hidden />
          </div>
        </a>
      ) : null}
    </div>
  );
}

function SupportFaqAccordion() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  return (
    <div className="divide-y divide-border-dim/80">
      {faqItems.map((faq, index) => {
        const isOpen = expandedIndex === index;

        return (
          <div key={faq.q}>
            <button
              type="button"
              className="flex w-full items-center justify-between px-1 py-3 text-left transition-colors hover:bg-brand-tint sm:px-2"
              onClick={() => setExpandedIndex(isOpen ? null : index)}
            >
              <span className="pr-4 text-sm font-medium text-text-primary">{faq.q}</span>
              {isOpen ? (
                <ChevronUp size={18} className="shrink-0 text-accent" aria-hidden />
              ) : (
                <ChevronDown size={18} className="shrink-0 text-text-muted" aria-hidden />
              )}
            </button>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-1 pb-4 text-sm leading-relaxed text-text-secondary sm:px-2">
                    {faq.a}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

function SupportRefundSection() {
  const { refundPolicy } = support;

  return (
    <Card>
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border-dim bg-brand-tint">
          <FileText className="h-6 w-6 text-accent" aria-hidden />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-text-primary">{refundPolicy.title}</h2>
          <p className="mt-1 text-sm text-text-muted">{refundPolicy.subtitle}</p>
        </div>
      </div>

      <div className="space-y-4">
        {refundPolicy.items.map((item) => (
          <div key={item.title} className="rounded-xl border border-border-dim/80 bg-page/60 p-4">
            <h3 className="mb-2 text-sm font-semibold text-accent">{item.title}</h3>
            <p className="text-sm leading-relaxed text-text-secondary">{item.body}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function SupportPage() {
  return (
    <PageContainer className="max-w-5xl">
      <PageHeader eyebrow="Help" title={support.pageTitle} description={support.pageSubtitle} />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-5"
      >
        <motion.div variants={itemVariants}>
          <SupportStatCards />
        </motion.div>

        <motion.div variants={itemVariants}>
          <SupportChannelCards />
        </motion.div>

        <motion.div variants={itemVariants} className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div id="faq" className="card-base overflow-hidden p-0 lg:col-span-3">
            <div className="flex items-center gap-3 border-b border-border-dim/80 px-5 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-dim bg-brand-tint">
                <HelpCircle className="h-5 w-5 text-accent" aria-hidden />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-text-primary">Frequently Asked Questions</h2>
                <p className="mt-1 text-sm text-text-muted">Common queries and system documentation</p>
              </div>
            </div>
            <div className="px-4 pb-3 sm:px-5">
              <SupportFaqAccordion />
            </div>
          </div>

          <div id="contact" className="lg:col-span-2">
            <SupportContactCard />
          </div>
        </motion.div>

        <motion.div variants={itemVariants}>
          <SupportRefundSection />
        </motion.div>
      </motion.div>
    </PageContainer>
  );
}
