export interface PinCopy {
  headline: string;
  title: string;
  description: string;
  keywords: string[];
}

const ANGLES = [
  "an honest overview",
  "what to check first",
  "a simple buyer guide",
  "pros and cons",
  "who it may suit",
  "a practical review",
  "key details to compare",
  "before you decide",
  "a plain-language breakdown",
  "questions buyers ask",
];

export function makePins(productName: string, count = 10): PinCopy[] {
  const name = productName.trim() || "this offer";
  return ANGLES.slice(0, Math.min(10, Math.max(1, count))).map((angle, index) => ({
    headline: `${name}: ${angle}`.slice(0, 80),
    title: `${name} — ${angle}`,
    description: `Review the main details, potential strengths, and trade-offs of ${name}. Use this overview to decide what to verify on the official page before buying.`,
    keywords: [name.toLowerCase(), "buyer guide", "product review", ANGLES[index].replace(/^an |^a /, "")],
  }));
}

export function isSchemaMissing(error: { code?: string; message?: string } | null): boolean {
  return Boolean(error && (error.code === "42P01" || error.code === "PGRST205" || error.code === "42703" || /does not exist|schema cache/i.test(error.message ?? "")));
}
