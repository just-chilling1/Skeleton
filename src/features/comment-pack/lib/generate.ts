import type { CommentPackVariant, CommentPackVideo } from "./types";

const LABELS = ["Insight-led", "Question-led", "Conversation starter", "Practical takeaway", "Short and natural"];

function clean(value: string, fallback: string, max = 180): string {
  return (value.trim() || fallback).replace(/\s+/g, " ").slice(0, max);
}

function videoTopic(video: CommentPackVideo | null, niche: string): string {
  if (!video) return clean(niche, "this topic", 100);
  const title = video.title.replace(/\s*[|–—:]\s*(full video|official video|youtube).*$/i, "").trim();
  return clean(title, niche || "this topic", 140);
}

export function generateCommentVariants(
  niche: string,
  destinationUrl: string,
  video: CommentPackVideo | null,
  count = 5,
): CommentPackVariant[] {
  const topic = videoTopic(video, niche);
  const safeUrl = destinationUrl.trim();
  const templates = [
    `The most useful part of this conversation is the focus on ${topic.toLowerCase()}. I’m going to test one small change this week and track what actually helps. ${safeUrl}`,
    `What would you add to this take on ${topic.toLowerCase()}? I found a practical checklist for comparing the options without overcomplicating it: ${safeUrl}`,
    `This is a good reminder to look for the principle behind the advice, not just the headline. The ${topic.toLowerCase()} resource here is a useful next step: ${safeUrl}`,
    `I appreciate the real-world angle here. For anyone exploring ${topic.toLowerCase()}, this breaks the next step into something easier to try: ${safeUrl}`,
    `A helpful question after watching this is: what can be measured before making a bigger change? This guide gives a simple way to start with ${topic.toLowerCase()}: ${safeUrl}`,
  ];
  return templates.slice(0, Math.max(3, Math.min(count, templates.length))).map((text, index) => ({
    id: `variant-${index + 1}`,
    label: LABELS[index] ?? `Variant ${index + 1}`,
    text,
  }));
}

export function slugifyPackTitle(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "comment-pack";
}
