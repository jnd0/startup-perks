import assert from 'node:assert/strict';
import test from 'node:test';
import { outboundUrl } from './outbound-url.mjs';

test('adds the source once, before the fragment', () => {
  const link = 'https://example.com/startups#apply';
  const tagged = 'https://example.com/startups?utm_source=startup-perks.com#apply';
  assert.equal(outboundUrl(link), tagged);
  assert.equal(outboundUrl(tagged), tagged);
});

test('preserves partner attribution and query encoding', () => {
  const link = 'https://example.com/?ref=partner%20code&token=a%2Bb&plan=1&plan=2';
  assert.equal(outboundUrl(link + '#start'), link + '&utm_source=startup-perks.com#start');
  const campaign = link + '&utm_source=partner&utm_medium=directory&utm_campaign=startups';
  assert.equal(outboundUrl(campaign), campaign);
});

test('leaves internal and non-web links alone', () => {
  for (const link of ['#apply', '/go/demo/', 'https://startup-perks.com/', 'https://www.startup-perks.com/about', 'mailto:team@example.com']) {
    assert.equal(outboundUrl(link), link);
  }
});
