"use client";

import { useEffect, useState } from "react";

const LINES = ["Opening secure session", "Checking connected sources", "Filtering opportunities", "Scan complete"];

export function ScanTerminal({ active }: { active: boolean }) {
  const [visible, setVisible] = useState(0);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setVisible((current) => Math.min(LINES.length, current + 1)), 450);
    return () => clearInterval(timer);
  }, [active]);
  return <div className="rounded-xl border border-accent/25 bg-black/30 p-4 font-mono text-xs text-accent">{LINES.slice(0, active ? visible : 0).map((line) => <p key={line}>&gt; {line}…</p>)}{active && visible < LINES.length && <span className="animate-pulse">▌</span>}</div>;
}

