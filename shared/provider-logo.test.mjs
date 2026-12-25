import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import localLogos from "../src/provider-logos.json" with { type: "json" };
import { providerIconSvg, providerLogo } from "../src/provider-logo.ts";

test("local provider logos and their recorded sources stay in sync", () => {
  const files = readdirSync(new URL("../public/logos/", import.meta.url));
  assert.deepEqual(files.filter(file => file.endsWith(".png")).sort(),
    Object.keys(localLogos).map(key => key + ".png").sort());
});

test("provider logos use the full company name and share assets across offers", () => {
  assert.equal(providerLogo("PandaVPN"), "/logos/pandavpn.png");
  assert.equal(providerLogo("X-HR"), "/logos/x-hr.png");
  assert.equal(providerLogo("Shor"), "/logos/shor.png");
  assert.equal(providerLogo("Stripe Atlas"), "/logos/stripe.png");
  assert.equal(providerLogo("Stripe Climate"), "/logos/stripe.png");
  assert.equal(providerLogo("Google Cloud"), "/logos/svg/google-cloud.svg");
  assert.match(providerIconSvg("google-cloud") ?? "", /^<svg xmlns=/);
  assert.equal(providerLogo("Google Example Company"), undefined);
});
