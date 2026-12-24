// Keep the original, more specific topics searchable and support old filter URLs.
const groups = {
  AI: ["AI"],
  Cloud: ["Cloud", "Infrastructure", "Platform"],
  "Developer Tools": ["DevOps", "Developer Tools", "CI/CD", "API", "Performance", "Monitoring"],
  "Data & Analytics": ["Data", "Database", "Analytics", "Search", "Research"],
  "Design & Media": ["Design", "Media", "Video"],
  Finance: ["Payments", "Banking", "Fintech", "Finance"],
  "HR & Payroll": ["HR & Payroll", "Recruiting", "HR", "Payroll"],
  "Marketing & Sales": ["Marketing", "Sales", "Email", "CRM", "Support", "Localization"],
  Productivity: ["Productivity", "Collaboration", "Product", "Operations"],
  "Security & Compliance": ["Compliance", "Security", "Identity", "Legal"],
  Web3: ["Web3", "Blockchain"],
  "Hardware & Industry": ["Hardware", "IoT", "Industrial", "Climate"],
};

export const categories = Object.keys(groups);
export const stages = ["Bootstrapped", "Pre-seed", "Seed", "Series A", "Series B", "Series B+"];
const aliases = new Map<string, string>();
for (const [group, topics] of Object.entries(groups)) {
  for (const topic of [group, ...topics]) aliases.set(topic.toLowerCase(), group);
}

export function categoryName(topic: string) {
  return aliases.get(topic.toLowerCase()) ?? topic;
}

export function stageName(stage: string) {
  const key = stage.toLowerCase();
  if (key === "bootstrap") return "Bootstrapped";
  return stages.find(name => name.toLowerCase() === key) ?? stage;
}

export function browsePath(type: "category" | "stage", name: string) {
  return `/perks/${type}/${name.toLowerCase().replaceAll("+", "-plus").replace(/[^a-z0-9]+/g, "-")}/`;
}

export function compareValue(a: number | undefined, b: number | undefined, ascending = false) {
  if (a === undefined) return b === undefined ? 0 : 1;
  if (b === undefined) return -1;
  return ascending ? a - b : b - a;
}

export function hasDisplayedValue(data: { creditValueUsd?: number; currency: string; amountDisplay: string }) {
  if (data.creditValueUsd === undefined) return true;
  return data.currency === "USD" && Array.from(data.amountDisplay.matchAll(/\$([\d,]+(?:\.\d+)?)([kKmM]?)(?![\w.])/g))
    .some(([, amount, suffix]) =>
      Number(amount.replaceAll(",", "")) * (suffix.toLowerCase() === "k" ? 1000 : suffix ? 1000000 : 1) === data.creditValueUsd);
}

export function searchTerms(query: string) {
  return query.toLowerCase().trim().split(/\s+/).filter(Boolean).map(term => {
    switch (term) {
      case "gcp": return ["google cloud", "gcp"];
      case "aws": return ["amazon web services", "aws"];
      case "hosting": return ["hosting", "cloud", "deployment"];
      case "ai": return ["ai", "artificial intelligence"];
      case "credits": return ["credit"];
      case "bootstrap": return ["bootstrapped"];
      default: return [term];
    }
  });
}

export function matchesSearch(text: string, terms: string[][]) {
  return terms.every(options => options.some(word =>
    word === "ai" ? /\bai\b|openai/.test(text) : text.includes(word)));
}
