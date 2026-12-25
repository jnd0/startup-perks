import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

import { categoryName, stageName, hasDisplayedValue, stages } from "./catalog";

const perks = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/perks" }),
  schema: z.object({
    company: z.string().min(2),
    title: z.string().min(8),
    summary: z.string().min(24),
    perkType: z.enum(["credit", "discount", "trial", "mixed", "free"]).default("credit"),
    amountDisplay: z.string().min(2),
    creditValueUsd: z.number().nonnegative().optional(),
    currency: z.string().min(3).max(3).default("USD"),
    eligibility: z.string().min(12),
    fundingStages: z.array(z.string().refine(value => stages.includes(stageName(value)), "Unknown funding stage")).default([]),
    regions: z.array(z.string().min(2)).default(["Global"]),
    categories: z.array(z.string().min(2)).min(1),
    applyUrl: z.string().url(),
    affiliate: z.boolean().default(false),
    sourceUrl: z.string().url(),
    lastVerified: z.coerce.date(),
    changedAt: z.coerce.date().optional(),
    expiresAt: z.coerce.date().optional(),
    verified: z.boolean().default(false),
    isActive: z.boolean().default(true),
  }).refine(hasDisplayedValue, {
    message: "Only rank USD values stated in amountDisplay",
    path: ["creditValueUsd"],
  }).transform(data => ({
    ...data,
    topics: data.categories,
    categories: [...new Set(data.categories.map(categoryName))],
    fundingStages: [...new Set(data.fundingStages.map(stageName))],
  })),
});

export const collections = { perks };
