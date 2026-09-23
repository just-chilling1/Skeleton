"use client";

import { FormEvent, useState } from "react";
import { Award, CheckCircle2, Loader2, Send } from "lucide-react";
import { brand } from "@/config/brand.config";

export default function LicenseRightsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(`I would like to request reseller license rights for ${brand.productName}.`);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/premium/license-rights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit request.");
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-3xl w-full">
      <div>
        <h1 className="brand-font text-2xl sm:text-3xl text-text-primary">License rights</h1>
        <p className="text-text-secondary mt-2">Request permission to resell selected {brand.productName} assets and templates.</p>
      </div>

      {submitted ? (
        <div className="card-base border-accent/30 flex items-start gap-3">
          <CheckCircle2 className="text-accent shrink-0" size={20} />
          <div>
            <p className="font-semibold text-text-primary">Request submitted</p>
            <p className="text-sm text-text-secondary mt-1">Our team will review your license rights request and follow up by email.</p>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="card-base flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Award className="text-accent" size={20} />
            <span className="font-semibold text-text-primary">License request form</span>
          </div>
          <input className="input-base w-full" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" required />
          <input className="input-base w-full" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" required />
          <textarea className="input-base w-full min-h-32" value={message} onChange={(e) => setMessage(e.target.value)} required />
          {error ? <p className="text-sm text-red-400">{error}</p> : null}
          <button type="submit" className="btn-primary w-fit inline-flex items-center gap-2" disabled={loading}>
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            Submit request
          </button>
        </form>
      )}
    </div>
  );
}
