"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Copy, ExternalLink, Loader2, RefreshCw, Trash2 } from "lucide-react";

interface Bridge {
  id: string;
  slug?: string | null;
  public_slug?: string | null;
  title: string;
  description?: string | null;
  affiliate_url: string;
  niche?: string | null;
  status: string;
  created_at: string;
}

export function BridgeLibrary() {
  const [bridges, setBridges] = useState<Bridge[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadBridges() {
    setLoading(true);
    const response = await fetch("/api/bridges");
    const payload = (await response.json()) as { data?: Bridge[]; error?: string };
    if (!response.ok) setNotice(payload.error ?? "Could not load bridges.");
    else setBridges(payload.data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    // Fetching remote data is the external synchronization this effect owns.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadBridges();
  }, []);

  async function deleteBridge(id: string) {
    if (!window.confirm("Delete this bridge page?")) return;
    setBusyId(id);
    const response = await fetch("/api/bridges", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (response.ok) setBridges((current) => current.filter((bridge) => bridge.id !== id));
    else setNotice("Could not delete that bridge.");
    setBusyId(null);
  }

  async function toggleStatus(bridge: Bridge) {
    setBusyId(bridge.id);
    const nextStatus = bridge.status === "paused" ? "live" : "paused";
    const response = await fetch("/api/bridges", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: bridge.id, status: nextStatus }),
    });
    if (response.ok) setBridges((current) => current.map((item) => item.id === bridge.id ? { ...item, status: nextStatus } : item));
    else setNotice("Could not update that bridge.");
    setBusyId(null);
  }

  function copyUrl(bridge: Bridge) {
    const url = `${window.location.origin}/review/${bridge.slug ?? bridge.public_slug ?? bridge.id}`;
    void navigator.clipboard.writeText(url);
    setNotice("Public link copied.");
  }

  if (loading) return <div className="card-base flex items-center gap-3 text-text-secondary"><Loader2 className="animate-spin" size={18} /> Loading your bridges…</div>;
  if (!bridges.length) {
    return <div className="card-base text-center"><p className="text-text-secondary">No bridge pages yet.</p><Link href="/sync" className="btn-primary mx-auto mt-4 w-fit">Create your first page</Link></div>;
  }

  return (
    <div className="flex flex-col gap-4">
      {notice ? <p role="status" className="rounded-lg border border-accent/20 bg-brand-tint p-3 text-sm text-text-secondary">{notice}</p> : null}
      {bridges.map((bridge) => {
        const publicPath = `/review/${bridge.slug ?? bridge.public_slug ?? bridge.id}`;
        const busy = busyId === bridge.id;
        return (
          <article key={bridge.id} className="card-base flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg text-text-primary">{bridge.title}</h2>
                <span className={`rounded-full px-2 py-1 text-[11px] font-semibold uppercase ${bridge.status === "paused" ? "bg-amber-400/10 text-amber-300" : "bg-success/10 text-emerald-300"}`}>{bridge.status}</span>
              </div>
              <p className="mt-1 text-sm text-text-secondary">{bridge.niche || "General"} · created {new Date(bridge.created_at).toLocaleDateString()}</p>
              <p className="mt-2 truncate text-xs text-text-muted">{window.location.origin}{publicPath}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link href={publicPath} target="_blank" className="btn-secondary px-3 py-2 text-sm"><ExternalLink size={15} /> Open</Link>
              <button type="button" className="btn-ghost px-3 py-2 text-sm" onClick={() => copyUrl(bridge)}><Copy size={15} /> Copy</button>
              <button type="button" disabled={busy} className="btn-ghost px-3 py-2 text-sm" onClick={() => void toggleStatus(bridge)}><RefreshCw size={15} /> {bridge.status === "paused" ? "Resume" : "Pause"}</button>
              <button type="button" disabled={busy} aria-label={`Delete ${bridge.title}`} className="btn-ghost px-3 py-2 text-sm text-red-300 hover:text-red-200" onClick={() => void deleteBridge(bridge.id)}>{busy ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}</button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
