"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { Download, Image as ImageIcon, Loader2, Sparkles, Trash2 } from "lucide-react";
import { imageForgeTemplates, type ImageForgeImage } from "@/features/image-forge/lib/types";
import { GenerationProgress } from "@/components/ui/generation-progress";

export default function ImageForgePage() {
  const [prompt, setPrompt] = useState("");
  const [images, setImages] = useState<ImageForgeImage[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/image-forge")
      .then(async (response) => {
        const data = (await response.json()) as { images?: ImageForgeImage[]; error?: string };
        if (!response.ok) throw new Error(data.error ?? "Could not load image library.");
        setImages(data.images ?? []);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load image library."));
  }, []);

  async function generate() {
    const value = prompt.trim();
    if (!value) {
      setError("Describe the visual you want to create.");
      return;
    }
    setBusy("generate");
    setError("");
    try {
      const response = await fetch("/api/image-forge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: value }),
      });
      const data = (await response.json()) as { image?: ImageForgeImage; error?: string };
      if (!response.ok || !data.image) throw new Error(data.error ?? "Could not generate image.");
      setImages((current) => [data.image!, ...current]);
      setPrompt("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not generate image.");
    } finally {
      setBusy("");
    }
  }

  async function remove(id: string) {
    setBusy(id);
    setError("");
    try {
      const response = await fetch(`/api/image-forge?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not remove image.");
      setImages((current) => current.filter((image) => image.id !== id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove image.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      <header>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent"><Sparkles size={15} />Image forge</p>
        <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Create visuals for your next step</h1>
        <p className="mt-3 subtitle">Generate a visual, keep it in your private library, and download it when you are ready to publish.</p>
      </header>

      <section className="card-base">
        <label className="block text-sm text-text-secondary" htmlFor="image-prompt">Describe your visual</label>
        <textarea id="image-prompt" className="input-base mt-2 min-h-32 w-full resize-y" value={prompt} onChange={(event) => setPrompt(event.target.value)} maxLength={2800} placeholder="A bright, editorial scene showing a creator planning a simple online offer..." />
        <div className="mt-4 flex flex-wrap gap-2">
          {imageForgeTemplates.map((template) => <button type="button" key={template.label} className="btn-ghost text-xs" onClick={() => setPrompt(template.prompt)}>{template.label}</button>)}
          <button type="button" className="btn-primary ml-auto" onClick={generate} disabled={busy !== ""}>{busy === "generate" ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}Generate</button>
        </div>
        <div className="mt-4">
          <GenerationProgress active={busy === "generate"} label="Generating your image..." />
        </div>
      </section>

      {error ? <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}

      <section>
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl text-text-primary">Your image library</h2><span className="text-xs text-text-muted">{images.length} saved</span></div>
        {images.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{images.map((image) => <article className="card-base overflow-hidden p-0" key={image.id}><img src={image.image_url} alt={image.prompt} className="aspect-video w-full object-cover" /><div className="flex flex-col gap-3 p-4"><p className="line-clamp-3 text-sm text-text-secondary">{image.prompt}</p><div className="flex items-center gap-2"><a className="btn-secondary flex-1 text-xs" href={image.image_url} download={`image-${image.id}.png`} target="_blank" rel="noreferrer"><Download size={14} />Download</a><button type="button" className="btn-ghost text-red-300" onClick={() => remove(image.id)} disabled={busy !== ""} aria-label="Delete image">{busy === image.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}</button></div></div></article>)}</div> : <div className="card-base flex flex-col items-center gap-3 py-12 text-center text-text-muted"><ImageIcon size={30} /><p>Your generated visuals will appear here.</p></div>}
      </section>
    </div>
  );
}
