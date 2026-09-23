"use client";

import Link from "next/link";
import { ArrowRight, Calculator, Info } from "lucide-react";
import { useMemo, useState } from "react";

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

export default function IncomeCalculatorPage() {
  const [visitors, setVisitors] = useState(100);
  const [conversion, setConversion] = useState(2.5);
  const [commission, setCommission] = useState(50);
  const projection = useMemo(() => {
    const daily = visitors * (conversion / 100) * commission;
    return { daily, weekly: daily * 7, monthly: daily * 30, sales: visitors * (conversion / 100) };
  }, [visitors, conversion, commission]);

  return (
    <div className="flex flex-col gap-8">
      <section className="card-base">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-brand-tint p-2 text-accent"><Calculator size={20} /></div>
          <div><h2 className="text-xl text-text-primary">Set your assumptions</h2><p className="mt-1 text-sm text-text-secondary">Use your own traffic and commission estimates. This is a planning tool, not a promise of earnings.</p></div>
        </div>
        <div className="mt-7 grid gap-6 md:grid-cols-3">
          <label className="text-sm font-medium text-text-primary">Visitors per day<span className="mt-3 flex items-center justify-between text-accent"><output>{visitors}</output><span className="text-xs text-text-muted">10–2,000</span></span><input type="range" min="10" max="2000" step="10" value={visitors} onChange={(event) => setVisitors(Number(event.target.value))} className="mt-3 w-full accent-accent" /></label>
          <label className="text-sm font-medium text-text-primary">Conversion rate<span className="mt-3 flex items-center justify-between text-accent"><output>{conversion.toFixed(1)}%</output><span className="text-xs text-text-muted">0.5–15%</span></span><input type="range" min="0.5" max="15" step="0.5" value={conversion} onChange={(event) => setConversion(Number(event.target.value))} className="mt-3 w-full accent-accent" /></label>
          <label className="text-sm font-medium text-text-primary">Commission per sale<span className="mt-3 flex items-center justify-between text-accent"><output>{money(commission)}</output><span className="text-xs text-text-muted">$5–$500</span></span><input type="range" min="5" max="500" step="5" value={commission} onChange={(event) => setCommission(Number(event.target.value))} className="mt-3 w-full accent-accent" /></label>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {[["Daily projection", projection.daily], ["Weekly projection", projection.weekly], ["Monthly projection", projection.monthly]].map(([label, value]) => <div key={label as string} className="card-base"><p className="text-sm text-text-secondary">{label as string}</p><p className="mt-2 brand-font text-3xl text-text-primary">{money(value as number)}</p><p className="mt-2 text-xs text-text-muted">Based on {projection.sales.toFixed(1)} sales/day</p></div>)}
      </section>
      <section className="card-base flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3"><Info className="mt-0.5 shrink-0 text-accent" size={18} /><p className="text-sm leading-relaxed text-text-secondary">Actual results depend on audience fit, offer terms, traffic quality, and many other factors.</p></div>
        <Link href="/sync" className="btn-primary shrink-0">Create a bridge <ArrowRight size={16} /></Link>
      </section>
    </div>
  );
}
