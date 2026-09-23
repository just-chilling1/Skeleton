export function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "site";
}

export function buildTopics(territory: string): Array<{ title: string; slug: string; isPillar: boolean }> {
  const name = territory.trim() || "Your Topic";
  const topics = [
    `The Complete Guide to ${name}`,
    `Best ${name} Ideas for Beginners`,
    `${name}: Common Mistakes and Better Approaches`,
    `How to Choose the Right ${name} Tools`,
  ];
  return topics.map((title, index) => ({
    title,
    slug: slugify(title),
    isPillar: index === 0,
  }));
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[character] ?? character));
}

