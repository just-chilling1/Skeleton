"use client";

import Link from "next/link";
import { Activity, CheckCircle2, Loader2, ScanSearch, Zap } from "lucide-react";
import { brand } from "@/config/brand.config";
import { useExtraction } from "../context/ExtractionContext";

const scanLines = ["Opening a secure session", "Checking connected sources", "Filtering available opportunities", "Preparing your extraction queue"];

export default function ExtractionPage() {
  const { connected, scanned, extracted, scanStatus, opportunities, balance, connectAndScan, extract } = useExtraction();
  const running = scanStatus === "connecting" || scanStatus === "scanning";
  return <div className="page-stack w-full max-w-3xl">
    <div><p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">Extraction</p><h1 className="brand-font mt-2 text-2xl text-text-primary sm:text-4xl">Scan and route opportunities</h1><p className="mt-2 text-text-secondary">Connect, scan, review the result, and save it to your account. This flow is training-safe and does not claim external earnings.</p></div>
    <section className="card-base flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-3">{[["Connect", connected], ["Scan", scanned], ["Extract", extracted]].map(([label, complete]) => <div key={String(label)} className="flex items-center gap-3 rounded-xl border border-border-dim p-3"><span className={`flex h-8 w-8 items-center justify-center rounded-full ${complete ? "bg-accent text-black" : "bg-white/5 text-text-muted"}`}>{complete ? <CheckCircle2 size={17} /> : <Activity size={16} />}</span><span className="text-sm font-semibold text-text-primary">{label}</span></div>)}</div>
      {running && <div className="rounded-xl border border-accent/25 bg-black/20 p-4 font-mono text-xs text-accent">{scanLines.map((line, index) => <p key={line} className={index < (scanStatus === "connecting" ? 1 : 4) ? "" : "text-text-muted"}>&gt; {line}…</p>)}</div>}
      {!scanned ? <button type="button" className="btn-primary inline-flex items-center justify-center gap-2" disabled={running} onClick={() => void connectAndScan()}>{running ? <Loader2 className="animate-spin" size={18} /> : <ScanSearch size={18} />} {running ? "Scanning…" : "Connect and scan"}</button> : <div className="flex flex-col gap-4"><div className="rounded-xl border border-accent/20 bg-accent/5 p-5"><p className="text-sm text-text-secondary">Opportunities found</p><p className="brand-font mt-1 text-4xl text-accent">{opportunities}</p><p className="mt-1 text-xs text-text-muted">Review the queue before routing it.</p></div>{!extracted ? <button type="button" className="btn-primary inline-flex items-center justify-center gap-2" disabled={running} onClick={() => void extract()}><Zap size={18} /> Save extraction result</button> : <p className="inline-flex items-center gap-2 text-accent"><CheckCircle2 size={18} /> Saved balance: {balance.toFixed(0)} units</p>}</div>}
    </section>
    <p className="text-xs text-text-muted">Session state is scoped to your signed-in {brand.productName} account. <Link href="/training" className="text-accent underline">Review training</Link>.</p>
  </div>;
}

