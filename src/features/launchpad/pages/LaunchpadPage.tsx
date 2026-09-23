"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarClock, Check, Circle, Loader2, Rocket, Sparkles } from "lucide-react";
import { launchpadIntegrations, launchpadSteps } from "@/config/launchpad.config";

export default function LaunchpadPage() {
  const [completed, setCompleted] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/launchpad")
      .then(async (response) => {
        const data = (await response.json()) as { completedSteps?: string[]; error?: string };
        if (!response.ok) throw new Error(data.error ?? "Could not load launch progress.");
        setCompleted(data.completedSteps ?? []);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load launch progress."));
  }, []);

  async function toggle(id: string) {
    const next = completed.includes(id) ? completed.filter((step) => step !== id) : [...completed, id];
    setBusy(id);
    setError("");
    try {
      const response = await fetch("/api/launchpad", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completedSteps: next }),
      });
      const data = (await response.json()) as { completedSteps?: string[]; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save launch progress.");
      setCompleted(data.completedSteps ?? next);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save launch progress.");
    } finally {
      setBusy("");
    }
  }

  const completeCount = launchpadSteps.filter((step) => completed.includes(step.id)).length;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
      <header>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent"><Rocket size={15} />Launchpad</p>
        <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Turn preparation into momentum</h1>
        <p className="mt-3 subtitle">A short, practical checklist for publishing your first useful promotion and learning from the response.</p>
      </header>

      <section className="card-base">
        <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-semibold text-text-primary">Launch progress</p><p className="mt-1 text-sm text-text-muted">{completeCount} of {launchpadSteps.length} steps complete</p></div><div className="text-2xl font-semibold text-accent">{Math.round((completeCount / launchpadSteps.length) * 100)}%</div></div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(completeCount / launchpadSteps.length) * 100}%` }} /></div>
      </section>

      {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}

      <section className="flex flex-col gap-4">
        {launchpadSteps.map((step, index) => {
          const isComplete = completed.includes(step.id);
          return <article className={`card-base flex gap-4 ${isComplete ? "border-accent/30" : ""}`} key={step.id}><button type="button" className="mt-1 shrink-0 text-accent" onClick={() => toggle(step.id)} disabled={busy !== ""} aria-label={`${isComplete ? "Mark incomplete" : "Mark complete"}: ${step.title}`}>{busy === step.id ? <Loader2 size={24} className="animate-spin" /> : isComplete ? <Check size={24} /> : <Circle size={24} />}</button><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-[0.18em] text-text-muted">Step {index + 1}</p><h2 className={`mt-1 text-lg font-semibold ${isComplete ? "text-text-muted line-through" : "text-text-primary"}`}>{step.title}</h2><p className="mt-2 text-sm leading-relaxed text-text-secondary">{step.description}</p>{step.href ? <Link href={step.href} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">Open tool <ArrowRight size={14} /></Link> : null}</div></article>;
        })}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {launchpadIntegrations.scheduler.enabled ? <div className="card-base"><CalendarClock className="text-accent" size={20} /><h2 className="mt-3 font-semibold text-text-primary">Keep a publishing rhythm</h2><p className="mt-2 text-sm text-text-secondary">Use the optional calendar integration to schedule reminders while final publishing stays in your hands.</p><Link href={launchpadIntegrations.scheduler.href} className="btn-secondary mt-4 text-xs">Open reminders</Link></div> : null}
        {launchpadIntegrations.socialProof.enabled ? <div className="card-base"><Sparkles className="text-accent" size={20} /><h2 className="mt-3 font-semibold text-text-primary">Community activity</h2><p className="mt-2 text-sm text-text-secondary">{launchpadIntegrations.socialProof.messages[0]}</p></div> : null}
      </section>
    </div>
  );
}
