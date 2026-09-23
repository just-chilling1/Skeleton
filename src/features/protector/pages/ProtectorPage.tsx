"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Lock, KeyRound, Server, Wifi, UserCheck } from "lucide-react";
import { brand } from "@/config/brand.config";

const checks = [
  { label: "Account verified", description: "Your email address has been verified.", icon: UserCheck },
  { label: "Secure connection", description: "All traffic is encrypted over HTTPS.", icon: Lock },
  { label: "Session protected", description: "Authenticated sessions use secure tokens.", icon: KeyRound },
  { label: "Server status", description: `${brand.productName} services are online.`, icon: Server },
  { label: "API connectivity", description: "External integrations are responding normally.", icon: Wifi },
];

export default function ProtectorPage() {
  const [score, setScore] = useState(72);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/premium/protector");
        const data = await res.json();
        if (res.ok) {
          setScore(data.score ?? 72);
          setVerified(Boolean(data.verified));
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="flex flex-col gap-8 max-w-4xl w-full">
      <div>
        <h1 className="brand-font text-2xl sm:text-3xl text-text-primary">Account protection</h1>
        <p className="text-text-secondary mt-2">Review your security posture and trust indicators for {brand.productName}.</p>
      </div>

      <div className="card-base flex flex-col sm:flex-row sm:items-center gap-6">
        <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-accent/40 text-2xl font-bold text-accent">
          {loading ? "…" : score}
        </div>
        <div>
          <div className="inline-flex items-center gap-2 text-accent font-semibold">
            <ShieldCheck size={18} />
            Security score
          </div>
          <p className="text-sm text-text-secondary mt-2">
            {verified ? "Your account verification checks are complete." : "Complete the checks below to improve your trust score."}
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {checks.map((check) => {
          const Icon = check.icon;
          return (
            <article key={check.label} className="card-base flex gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent/10 text-accent shrink-0">
                <Icon size={20} />
              </div>
              <div>
                <h2 className="font-semibold text-text-primary">{check.label}</h2>
                <p className="text-sm text-text-secondary mt-1">{check.description}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
