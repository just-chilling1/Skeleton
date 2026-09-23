export type CommentPackTrackingEvent = "comment_pack_open" | "comment_pack_click" | "comment_pack_copy";

export function trackCommentPackEvent(
  event: CommentPackTrackingEvent,
  metadata?: { packSlug?: string; targetUrl?: string },
) {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({ event, ...metadata });
  try {
    const sent = navigator.sendBeacon?.(
      "/api/track/specialist-popup",
      new Blob([body], { type: "text/plain" }),
    );
    if (!sent) {
      fetch("/api/track/specialist-popup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Analytics should never block copying or navigation.
  }
}
