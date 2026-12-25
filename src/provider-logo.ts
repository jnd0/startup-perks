import { icons } from "@iconify-json/logos";
import localLogos from "./provider-logos.json";

const aliases = new Map([
  ["amazon-web-services", "aws"],
  ["grafana-labs", "grafana"],
  ["stripe-atlas", "stripe"],
  ["stripe-climate", "stripe"],
  ["twilio-segment", "segment"],
]);

export function providerLogo(company: string): string | undefined {
  const key = company.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const name = aliases.get(key) ?? key;
  if (Object.hasOwn(localLogos, name)) return `/logos/${name}.png`;

  const mark = icons.icons[name + "-icon"] ?? icons.icons[name];
  if (!mark?.body) return undefined;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${mark.width ?? icons.width ?? 16} ${mark.height ?? icons.height ?? 16}">${mark.body}</svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
