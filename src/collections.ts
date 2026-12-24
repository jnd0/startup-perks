import { getCollection } from "astro:content";
import { browsePath, compareValue, stages } from "./catalog";

export async function collections() {
  const active = (await getCollection("perks", p => p.data.isActive))
    .sort((a, b) => compareValue(a.data.creditValueUsd, b.data.creditValueUsd));
  const names = [...new Set(active.flatMap(p => p.data.categories))].sort();
  return (["category", "stage"] as const).flatMap(type =>
    (type === "category" ? names : stages).map(name => {
      const field = type === "category" ? "categories" : "fundingStages";
      const entries = active.filter(p => p.data[field].includes(name));
      const title = type === "category"
        ? name === "AI" ? "AI credits and perks for startups" : `${name} perks for startups`
        : `Perks for ${name === "Bootstrapped" ? "bootstrapped" : name} startups`;
      return { type, name, title, entries, path: browsePath(type, name) };
    }).filter(group => group.entries.length)
  );
}
