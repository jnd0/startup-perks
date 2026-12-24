import { categoryName, stageName, compareValue, matchesSearch, searchTerms } from "./catalog";

export function initDirectory() {
  const grid = document.getElementById("resultsGrid");
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll<HTMLElement>(".perk-row"));
  const input = (id: string) => document.getElementById(id) as HTMLInputElement;
  const search = input("searchInput"),
    sort = input("sortSelect"),
    verified = input("verifiedOnly");
  const params = new URLSearchParams(location.search);
  const checks = Array.from(document.querySelectorAll<HTMLInputElement>(".choices input"));
  const menus = document.querySelectorAll("details[name=filters]");
  const storageKey = "startup-perks:saved";
  let saved = new Set<string>();
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (Array.isArray(ids)) saved = new Set(ids);
  } catch {
    input("storageNotice").hidden = false;
  }
  const marks = Array.from(grid.querySelectorAll<HTMLButtonElement>("[data-save]"));
  let onlySaved = params.get("saved") === "1";
  search.value = params.get("q") ?? "";
  verified.checked = params.has("verified");
  sort.value = params.get("sort") || "credit-desc";
  if (!sort.value) sort.value = "credit-desc";
  for (const box of checks) {
    const normalize = box.name === "stage" ? stageName : categoryName;
    box.checked = params.getAll(box.name).some(value => normalize(value).toLowerCase() === box.value);
  }

  function render() {
    const query = search.value.trim();
    const terms = searchTerms(query);
    const url = new URL(location.href);
    for (const key of ["q", "category", "stage", "saved", "verified", "sort"]) url.searchParams.delete(key);
    if (query) url.searchParams.set("q", search.value);
    if (onlySaved) url.searchParams.set("saved", "1");
    if (verified.checked) url.searchParams.set("verified", "1");
    if (sort.value !== "credit-desc") url.searchParams.set("sort", sort.value);
    for (const c of checks) if (c.checked) url.searchParams.append(c.name, c.value);
    if (url.href !== location.href) history.replaceState(history.state, "", url);
    const categories = url.searchParams.getAll("category"),
      stages = url.searchParams.getAll("stage");
    document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
      const n = url.searchParams.getAll(el.dataset.count!).length;
      el.textContent = n ? String(n) : "";
    });
    input("clearFilters").hidden = !(
      query ||
      categories.length ||
      stages.length ||
      verified.checked ||
      sort.value !== "credit-desc"
    );
    const placement = document.querySelector<HTMLElement>(".placement");
    if (placement) placement.hidden = onlySaved || !input("clearFilters").hidden;
    input("saved").setAttribute("aria-pressed", String(onlySaved));
    input("all").setAttribute("aria-pressed", String(!onlySaved));
    for (const btn of marks) btn.setAttribute("aria-pressed", String(saved.has(btn.dataset.save!)));
    input("savedCount").textContent = String(marks.filter((btn) => saved.has(btn.dataset.save!)).length);
    const matches = (list: string[], value = "") =>
      !list.length || list.some((v) => value.split("|").includes(v));
    const visible = cards.filter((card) => {
      const d = card.dataset;
      card.hidden = !!(
        !matchesSearch(d.search ?? "", terms) ||
        (onlySaved && !saved.has(d.slug!)) ||
        (verified.checked && d.verified !== "true") ||
        !matches(categories, d.categories) ||
        !matches(stages, d.stages)
      );
      return !card.hidden;
    });
    visible.sort(({ dataset: a }, { dataset: b }) => {
      switch (sort.value) {
        case "recently-verified":
          return Number(b.lastVerified) - Number(a.lastVerified);
        case "company-asc":
          return a.company!.localeCompare(b.company!);
        default:
          return compareValue(
            a.credit === undefined ? undefined : Number(a.credit),
            b.credit === undefined ? undefined : Number(b.credit),
            sort.value === "credit-asc",
          );
      }
    });
    if (visible.some((c, i) => c !== grid!.children[i])) grid!.prepend(...visible);
    input("emptyState").hidden = visible.length > 0;
    input("totalCount").textContent = visible.length + " result" + (visible.length === 1 ? "" : "s");
  }
  for (const btn of marks)
    btn.onclick = () => {
      const id = btn.dataset.save!;
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      try {
        localStorage.setItem(storageKey, JSON.stringify([...saved]));
      } catch {
        input("storageNotice").hidden = false;
      }
      render();
    };
  input("saved").onclick = () => {
    onlySaved = true;
    render();
  };
  input("all").onclick = () => {
    onlySaved = false;
    render();
  };
  input("clearFilters").onclick = () => {
    search.value = "";
    sort.value = "credit-desc";
    verified.checked = false;
    checks.forEach((c) => (c.checked = false));
    render();
  };
  input("resetAll").onclick = () => {
    onlySaved = false;
    input("clearFilters").click();
  };
  for (const c of [...checks, verified, sort]) c.onchange = render;
  search.oninput = render;
  const cleanup = new AbortController();
  document.addEventListener("astro:before-swap", () => cleanup.abort(), { once: true });
  for (const menu of menus) {
    document.addEventListener(
      "click",
      (e) => {
        if (!menu.contains(e.target as Node)) menu.removeAttribute("open");
      },
      { signal: cleanup.signal },
    );
    menu.addEventListener("keydown", (e) => {
      if ((e as KeyboardEvent).key === "Escape") {
        menu.removeAttribute("open");
        menu.querySelector("summary")?.focus();
      }
    });
  }
  render();
}
