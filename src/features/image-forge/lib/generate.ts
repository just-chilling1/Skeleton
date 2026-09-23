function findImageUrl(value: unknown, depth = 0): string | null {
  if (depth > 6 || value == null) return null;
  if (typeof value === "string") {
    return /^https?:\/\//i.test(value) || value.startsWith("data:image/")
      ? value
      : null;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const url = findImageUrl(item, depth + 1);
      if (url) return url;
    }
    return null;
  }
  if (typeof value === "object") {
    const object = value as Record<string, unknown>;
    for (const key of [
      "url",
      "image_url",
      "generated_image",
      "image",
      "result",
      "output",
      "data",
    ]) {
      const url = findImageUrl(object[key], depth + 1);
      if (url) return url;
    }
    const base64 = object.image_base64 ?? object.b64_json ?? object.base64;
    if (typeof base64 === "string" && base64.length > 200) {
      return `data:image/png;base64,${base64.replace(/\s/g, "")}`;
    }
  }
  return null;
}

export async function generateImage(prompt: string) {
  const key = process.env.RAPIDAPI_KEY;
  const host = process.env.RAPIDAPI_IMAGE_HOST ?? process.env.RAPIDAPI_HOST_IMAGE;
  const path = process.env.RAPIDAPI_IMAGE_PATH ?? "/texttoimage";

  if (!key || !host) {
    throw new Error(
      "Image generation is not configured. Set RAPIDAPI_KEY and an image host."
    );
  }

  const response = await fetch(`https://${host}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-rapidapi-key": key,
      "x-rapidapi-host": host,
    },
    body: JSON.stringify({ prompt, text: prompt, width: 1200, height: 675 }),
    signal: AbortSignal.timeout(120_000),
  });

  if (!response.ok) {
    throw new Error(`Image provider returned HTTP ${response.status}.`);
  }

  const url = findImageUrl(await response.json());
  if (!url) throw new Error("Image provider returned no usable URL.");
  return url;
}
