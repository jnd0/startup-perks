import test from "node:test";
import assert from "node:assert/strict";
import {
  browsePath, categoryName, compareValue, hasDisplayedValue, matchesSearch, searchTerms, stageName,
} from "../src/catalog.ts";
import www from "../workers/www/index.ts";

test("search requires every word and recognizes common aliases", () => {
  const match = (text, query) => matchesSearch(text, searchTerms(query));
  assert(match("inference credit for ai companies", " AI  credits "));
  assert(match("google cloud", "GCP"));
  assert(match("deployments on cloud", "hosting"));
  assert(match("amazon web services", "aws"));
  assert(!match("email credits", "ai credits"));
  assert(!match("ai company", "ai credits"));
  assert(match("anything", "   "));
});

test("unknown values sort last in both directions, including after a known zero", () => {
  const rows = [{}, { value: 10 }, { value: 0 }, {}, { value: 100 }];
  for (const ascending of [true, false]) {
    const values = rows.toSorted((a, b) => compareValue(a.value, b.value, ascending)).map(r => r.value);
    assert.deepEqual(values, [...(ascending ? [0, 10, 100] : [100, 10, 0]), undefined, undefined]);
  }
});

test("a ranking requires the same amount in visible USD", () => {
  const valid = (amountDisplay, creditValueUsd, currency = "USD") =>
    hasDisplayedValue({ amountDisplay, creditValueUsd, currency });
  assert(valid("Credits vary", undefined));
  assert(valid("Up to $15,000", 15000));
  assert(valid("$5K in credits", 5000));
  assert(!valid("Credits vary", 20000));
  assert(!valid("400,000 credits", 40000));
  assert(!valid("$5,000", 500));
  assert(!valid("€36,000", 36000, "EUR"));
});

test("legacy filters and grouped browse URLs agree", () => {
  assert.equal(stageName("bootstrap"), "Bootstrapped");
  assert.equal(categoryName("hr"), categoryName("Payroll"));
  assert.equal(browsePath("category", categoryName("payroll")), "/perks/category/hr-payroll/");
  assert.notEqual(browsePath("stage", "Series B+"), browsePath("stage", "Series B"));
});

test("www redirects preserve filters and always use the apex host", () => {
  const response = www.fetch(new Request("https://www.startup-perks.com/perks/?q=ai%20credits&stage=seed"));
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("location"), "https://startup-perks.com/perks/?q=ai%20credits&stage=seed");
});
