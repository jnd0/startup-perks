import { icons } from "@iconify-json/logos";
import localLogos from "../src/provider-logos.json" with { type: "json" };

const aliases = new Map([
  ["amazon-web-services", "aws"],
  ["grafana-labs", "grafana"],
  ["stripe-atlas", "stripe"],
  ["stripe-climate", "stripe"],
  ["twilio-segment", "segment"],
]);

/** @param {string} company */
export function providerLogoKey(company) {
  const key = company.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return aliases.get(key) ?? key;
}

/** @param {string} name */
export function providerIconSvg(name) {
  const mark = icons.icons[name + "-icon"] ?? icons.icons[name];
  if (!mark?.body) return undefined;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${mark.width ?? icons.width ?? 16} ${mark.height ?? icons.height ?? 16}">${mark.body}</svg>`;
}

/** @param {string} company */
export function providerLogo(company) {
  const name = providerLogoKey(company);
  if (Object.hasOwn(localLogos, name)) return `/logos/${name}.png`;
  if (!providerIconSvg(name)) return undefined;
  return `/logos/svg/${name}.svg`;
}
