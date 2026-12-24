import { getCollection } from "astro:content";
import type { APIRoute } from "astro";

const escape = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export const GET: APIRoute = async ({ site }) => {
  const perks = await getCollection("perks", ({ data }) => data.isActive && !!data.changedAt);
  perks.sort((a, b) => b.data.changedAt!.getTime() - a.data.changedAt!.getTime() || a.id.localeCompare(b.id));
  const items = perks.map(({ id, data }) => {
    const link = escape(new URL(`/perks/${id}/`, site).href);
    const date = data.changedAt!;
    return `<item>
      <title>${escape(data.company + " — " + data.amountDisplay)}</title>
      <description>${escape(data.summary)}</description>
      <link>${link}</link>
      <guid isPermaLink="false">${link}#${date.toISOString()}</guid>
      <pubDate>${date.toUTCString()}</pubDate>
    </item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>StartupPerks</title>
  <link>${escape(new URL("/", site).href)}</link>
  <description>New and changed startup credits, trials and discounts</description>
  ${items.join("\n")}
</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
