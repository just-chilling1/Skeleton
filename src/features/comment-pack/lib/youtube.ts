import type { CommentPackVideo } from "./types";

type YouTubeApiItem = {
  id?: { videoId?: string };
  videoId?: string;
  snippet?: {
    title?: string;
    description?: string;
    channelTitle?: string;
    publishedAt?: string;
    thumbnails?: { medium?: { url?: string }; default?: { url?: string } };
  };
  title?: string;
  description?: string;
  channelTitle?: string;
  url?: string;
  link?: string;
  thumbnail?: string;
  thumbnailUrl?: string;
  publishedAt?: string;
  viewCount?: number | string;
  views?: number | string;
};

function stableId(value: string): string {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = ((hash << 5) - hash) + value.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function numberOrNull(value: unknown): number | null {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function normalizeItem(item: YouTubeApiItem): CommentPackVideo | null {
  const snippet = item.snippet ?? {};
  const videoId = item.id?.videoId ?? item.videoId;
  const rawUrl = item.url ?? item.link;
  const url = videoId
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`
    : rawUrl?.startsWith("http") ? rawUrl : "";
  if (!url) return null;

  const title = snippet.title ?? item.title ?? "";
  if (!title.trim()) return null;
  return {
    id: videoId ?? stableId(url),
    title: title.trim().slice(0, 240),
    channel: (snippet.channelTitle ?? item.channelTitle ?? "YouTube creator").trim().slice(0, 120),
    description: (snippet.description ?? item.description ?? "").trim().slice(0, 600),
    thumbnailUrl: snippet.thumbnails?.medium?.url ?? snippet.thumbnails?.default?.url ?? item.thumbnailUrl ?? item.thumbnail ?? "",
    url,
    publishedAt: snippet.publishedAt ?? item.publishedAt ?? null,
    viewCount: numberOrNull(item.viewCount ?? item.views),
  };
}

function responseItems(data: unknown): YouTubeApiItem[] {
  if (!data || typeof data !== "object") return [];
  const value = data as Record<string, unknown>;
  const items = value.items ?? value.contents ?? value.results ?? value.videos ?? data;
  if (!Array.isArray(items)) return [];
  return items.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const record = item as YouTubeApiItem & { video?: YouTubeApiItem; snippet?: YouTubeApiItem["snippet"] };
    return [record.video ?? record];
  });
}

async function searchWithYouTubeApi(query: string): Promise<CommentPackVideo[]> {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (!apiKey) throw new Error("YOUTUBE_API_KEY is not configured.");
  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.searchParams.set("part", "snippet");
  url.searchParams.set("type", "video");
  url.searchParams.set("maxResults", "12");
  url.searchParams.set("q", query);
  url.searchParams.set("key", apiKey);
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`YouTube search returned HTTP ${response.status}.`);
  const data = await response.json();
  return responseItems(data).map(normalizeItem).filter((item): item is CommentPackVideo => Boolean(item));
}

async function searchWithRapidApi(query: string): Promise<CommentPackVideo[]> {
  const key = process.env.RAPIDAPI_KEY?.trim();
  const host = (process.env.RAPIDAPI_HOST_YOUTUBE ?? process.env.RAPIDAPI_HOST)?.trim();
  if (!key || !host) throw new Error("RapidAPI YouTube credentials are not configured.");
  const url = new URL(`https://${host}/search`);
  url.searchParams.set("query", query);
  url.searchParams.set("sort", "relevance");
  const response = await fetch(url, {
    headers: { "x-rapidapi-key": key, "x-rapidapi-host": host },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`RapidAPI YouTube search returned HTTP ${response.status}.`);
  const data = await response.json();
  return responseItems(data).map(normalizeItem).filter((item): item is CommentPackVideo => Boolean(item)).slice(0, 12);
}

export async function searchYouTubeVideos(query: string): Promise<CommentPackVideo[]> {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  const rapidKey = process.env.RAPIDAPI_KEY?.trim();
  const rapidHost = (process.env.RAPIDAPI_HOST_YOUTUBE ?? process.env.RAPIDAPI_HOST)?.trim();
  if (!apiKey && !(rapidKey && rapidHost)) {
    throw new Error("Video search is not configured. Set YOUTUBE_API_KEY or RapidAPI YouTube credentials.");
  }

  if (apiKey) {
    try {
      const videos = await searchWithYouTubeApi(query);
      if (videos.length) return videos;
      if (!(rapidKey && rapidHost)) throw new Error("No YouTube videos matched that topic.");
    } catch (error) {
      if (!(rapidKey && rapidHost)) throw error;
    }
  }
  const videos = await searchWithRapidApi(query);
  if (!videos.length) throw new Error("No YouTube videos matched that topic.");
  return videos;
}
