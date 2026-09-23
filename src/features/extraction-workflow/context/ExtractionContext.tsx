"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

interface ExtractionState {
  connected: boolean;
  scanned: boolean;
  extracted: boolean;
  scanStatus: "idle" | "connecting" | "scanning" | "ready" | "extracted";
  opportunities: number;
  balance: number;
}

interface ExtractionContextValue extends ExtractionState {
  sessionLoaded: boolean;
  connectAndScan: () => Promise<void>;
  extract: () => Promise<void>;
  reset: () => Promise<void>;
}

const initial: ExtractionState = { connected: false, scanned: false, extracted: false, scanStatus: "idle", opportunities: 0, balance: 0 };
const ExtractionContext = createContext<ExtractionContextValue | null>(null);

export function ExtractionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(initial);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  useEffect(() => {
    void fetch("/api/extraction/session", { cache: "no-store" }).then((response) => response.json()).then((data) => {
      const row = data.session ?? {};
      setState({ connected: Boolean(row.connected), scanned: Boolean(row.scanned), extracted: Boolean(row.extracted), scanStatus: row.extracted ? "extracted" : row.scanned ? "ready" : row.connected ? "scanning" : "idle", opportunities: Number(row.opportunities ?? row.commissions_found ?? 0), balance: Number(row.balance ?? 0) });
      setSessionLoaded(true);
    }).catch(() => setSessionLoaded(true));
  }, []);
  const save = useCallback((patch: Record<string, unknown>) => { void fetch("/api/extraction/session", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) }); }, []);
  const connectAndScan = useCallback(async () => {
    setState((current) => ({ ...current, scanStatus: "connecting" }));
    await new Promise((resolve) => setTimeout(resolve, 500));
    setState((current) => ({ ...current, connected: true, scanStatus: "scanning" }));
    await new Promise((resolve) => setTimeout(resolve, 700));
    const opportunities = 12 + Math.floor(Math.random() * 18);
    setState((current) => ({ ...current, scanned: true, scanStatus: "ready", opportunities }));
    save({ connected: true, scanned: true, opportunities, commissionsFound: opportunities });
  }, [save]);
  const extract = useCallback(async () => {
    setState((current) => ({ ...current, scanStatus: "scanning" }));
    await new Promise((resolve) => setTimeout(resolve, 500));
    setState((current) => ({ ...current, extracted: true, scanStatus: "extracted", balance: current.balance + current.opportunities }));
    save({ connected: true, scanned: true, extracted: true, balance: state.balance + state.opportunities, commissionsFound: 0 });
  }, [save, state.balance, state.opportunities]);
  const reset = useCallback(async () => { await fetch("/api/extraction/session", { method: "DELETE" }); setState(initial); }, []);
  return <ExtractionContext.Provider value={{ ...state, sessionLoaded, connectAndScan, extract, reset }}>{children}</ExtractionContext.Provider>;
}

export function useExtraction() {
  const context = useContext(ExtractionContext);
  if (!context) throw new Error("useExtraction must be used within ExtractionProvider");
  return context;
}

