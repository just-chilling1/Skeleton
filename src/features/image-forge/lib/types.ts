export type ImageForgeImage = {
  id: string;
  prompt: string;
  image_url: string;
  created_at: string;
};

export const imageForgeTemplates = [
  {
    label: "Product highlight",
    prompt: "A clean, premium marketing visual highlighting a useful digital product",
  },
  {
    label: "Lifestyle scene",
    prompt: "A warm, natural lifestyle scene that makes a practical online business idea feel achievable",
  },
  {
    label: "Social post",
    prompt: "A bold, scroll-stopping social media visual with clear subject focus and no text",
  },
] as const;
