/** Add directory attribution without re-encoding partner query parameters.
 * @param {string} href
 */
export function outboundUrl(href) {
  if (!/^https?:\/\//i.test(href)) return href;

  const url = new URL(href);
  if (url.hostname === 'startup-perks.com' || url.hostname === 'www.startup-perks.com') return href;
  if (url.searchParams.has('utm_source')) return href;

  url.search += (url.search ? '&' : '?') + 'utm_source=startup-perks.com';
  return url.href;
}
