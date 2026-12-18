"use client";

import { useState } from "react";
import { Clock, Play, Sparkles } from "lucide-react";

interface PremiumVideoTutorialProps {
  vimeoId?: string;
  title: string;
  description: string;
  iframeTitle: string;
}

export function PremiumVideoTutorial({
  vimeoId = "",
  title,
  description,
  iframeTitle,
}: PremiumVideoTutorialProps) {
  const [open, setOpen] = useState(false);
  const hasVideo = Boolean(vimeoId);

  return (
    <section className="glass-card overflow-hidden p-0">
      <div className="flex flex-col md:flex-row">
        <div className="relative bg-page md:w-1/2">
          <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
            {open && hasVideo ? (
              <iframe
                src={`https://player.vimeo.com/video/${vimeoId}?badge=0&autopause=0&autoplay=1`}
                className="absolute inset-0 h-full w-full"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                title={iframeTitle}
              />
            ) : (
              <button
                type="button"
                onClick={() => hasVideo && setOpen(true)}
                disabled={!hasVideo}
                aria-label={hasVideo ? `Play ${iframeTitle}` : `${iframeTitle} — coming soon`}
                className="absolute inset-0 flex w-full flex-col items-center justify-center gap-3 bg-page text-left disabled:cursor-default"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-text-on-accent opacity-90 shadow-brand transition-transform duration-300 hover:scale-105">
                  <Play className="ml-1 h-8 w-8 fill-current" />
                </span>
                {hasVideo ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-[13px] font-medium text-white backdrop-blur-sm">
                    ▶ Click to Play Video
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-[13px] font-medium text-white backdrop-blur-sm">
                    <Clock size={12} />
                    Training video coming soon
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
        <div className="flex flex-col justify-center gap-4 p-8 md:w-1/2 md:p-10">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-accent" />
            <span className="text-[13px] font-medium uppercase tracking-[0.2em] text-accent">
              Watch First
            </span>
          </div>
          <h2 className="text-2xl font-semibold text-text-primary">{title}</h2>
          <p className="leading-relaxed text-text-secondary">{description}</p>
        </div>
      </div>
    </section>
  );
}
