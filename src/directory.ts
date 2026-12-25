import { categoryName, stageName, compareValue, matchesSearch, searchTerms } from "./catalog";

interface IndexedCard {
  el: HTMLElement;
  initialIndex: number;
  slug: string;
  search: string;
  categories: Set<string>;
  stages: Set<string>;
  verified: boolean;
  credit: number | undefined;
  company: string;
  lastVerified: number;
}

export function initDirectory() {
  const grid = document.getElementById("resultsGrid");
  if (!grid) return;

  const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const search = byId<HTMLInputElement>("searchInput");
  const sort = byId<HTMLSelectElement>("sortSelect");
  const verified = byId<HTMLInputElement>("verifiedOnly");
  const clearFiltersBtn = byId<HTMLButtonElement>("clearFilters");
  const savedTab = byId<HTMLButtonElement>("saved");
  const allTab = byId<HTMLButtonElement>("all");
  const savedCountEl = byId<HTMLElement>("savedCount");
  const emptyStateEl = byId<HTMLElement>("emptyState");
  const totalCountEl = byId<HTMLElement>("totalCount");
  const storageNoticeEl = byId<HTMLElement>("storageNotice");
  const resetAllBtn = byId<HTMLButtonElement>("resetAll");
  const placement = document.querySelector<HTMLElement>(".placement");
  const countEls = Array.from(document.querySelectorAll<HTMLElement>("[data-count]"));
  const checks = Array.from(document.querySelectorAll<HTMLInputElement>(".choices input"));
  const menus = document.querySelectorAll("details[name=filters]");

  const items: IndexedCard[] = Array.from(grid.querySelectorAll<HTMLElement>(".perk-row")).map((el, initialIndex) => {
    const d = el.dataset;
    const rawCategories = d.categories ?? "";
    const rawStages = d.stages ?? "";
    const companyText = el.querySelector(".company strong")?.textContent ?? "";
    const amountText = el.querySelector(".offer h3")?.textContent ?? "";
    const summaryText = el.querySelector(".offer p")?.textContent ?? "";
    return {
      el,
      initialIndex,
      slug: d.slug ?? "",
      search: [
        companyText,
        amountText,
        summaryText,
        d.search ?? "",
        rawCategories.replaceAll("|", " "),
        rawStages.replaceAll("|", " "),
      ]
        .join(" ")
        .toLowerCase(),
      categories: new Set(rawCategories ? rawCategories.split("|") : []),
      stages: new Set(rawStages ? rawStages.split("|") : []),
      verified: d.verified === "true",
      credit: d.credit === undefined || d.credit === "" ? undefined : Number(d.credit),
      company: d.company ?? "",
      lastVerified: Number(d.lastVerified),
    };
  });

  const marks = Array.from(grid.querySelectorAll<HTMLButtonElement>("[data-save]"));
  const storageKey = "startup-perks:saved";
  let saved = new Set<string>();
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (Array.isArray(ids)) saved = new Set(ids);
  } catch {
    storageNoticeEl.hidden = false;
  }

  const params = new URLSearchParams(location.search);
  let onlySaved = params.get("saved") === "1";
  search.value = params.get("q") ?? "";
  verified.checked = params.has("verified");
  sort.value = params.get("sort") || "credit-desc";
  if (!sort.value) sort.value = "credit-desc";
  for (const box of checks) {
    const normalize = box.name === "stage" ? stageName : categoryName;
    box.checked = params.getAll(box.name).some((value) => normalize(value).toLowerCase() === box.value);
  }

  let appliedSort = "credit-desc";
  let urlTimer: number | undefined;

  function syncUrl(immediate: boolean) {
    const commit = () => {
      const url = new URL(location.href);
      for (const key of ["q", "category", "stage", "saved", "verified", "sort"]) {
        url.searchParams.delete(key);
      }
      if (search.value.trim()) url.searchParams.set("q", search.value);
      if (onlySaved) url.searchParams.set("saved", "1");
      if (verified.checked) url.searchParams.set("verified", "1");
      if (sort.value !== "credit-desc") url.searchParams.set("sort", sort.value);
      for (const c of checks) if (c.checked) url.searchParams.append(c.name, c.value);
      if (url.href !== location.href) history.replaceState(history.state, "", url);
    };

    if (urlTimer !== undefined) {
      clearTimeout(urlTimer);
      urlTimer = undefined;
    }
    if (immediate) {
      commit();
    } else {
      urlTimer = window.setTimeout(commit, 250);
    }
  }

  function syncSavedUI() {
    let savedVisibleCount = 0;
    for (const btn of marks) {
      const isSaved = saved.has(btn.dataset.save!);
      if (isSaved) savedVisibleCount++;
      btn.setAttribute("aria-pressed", String(isSaved));
    }
    savedCountEl.textContent = String(savedVisibleCount);
  }

  function applySortOrder() {
    if (sort.value === appliedSort) return;
    appliedSort = sort.value;
    items.sort((a, b) => {
      let diff = 0;
      switch (appliedSort) {
        case "recently-verified":
          diff = b.lastVerified - a.lastVerified;
          break;
        case "company-asc":
          diff = a.company.localeCompare(b.company);
          break;
        default:
          diff = compareValue(a.credit, b.credit, appliedSort === "credit-asc");
          break;
      }
      return diff || a.initialIndex - b.initialIndex;
    });
    const frag = document.createDocumentFragment();
    for (const item of items) frag.append(item.el);
    grid!.append(frag);
  }

  function render(immediateUrl = true) {
    const query = search.value.trim();
    const terms = searchTerms(query);
    const categories: string[] = [];
    const stages: string[] = [];
    for (const c of checks) {
      if (!c.checked) continue;
      if (c.name === "category") categories.push(c.value);
      else if (c.name === "stage") stages.push(c.value);
    }

    syncUrl(immediateUrl);

    for (const el of countEls) {
      const n = el.dataset.count === "category" ? categories.length : stages.length;
      el.textContent = n ? String(n) : "";
    }

    const hasFilters = Boolean(
      query ||
      categories.length ||
      stages.length ||
      verified.checked ||
      sort.value !== "credit-desc",
    );
    clearFiltersBtn.hidden = !hasFilters;
    if (placement) placement.hidden = onlySaved || hasFilters;
    savedTab.setAttribute("aria-pressed", String(onlySaved));
    allTab.setAttribute("aria-pressed", String(!onlySaved));

    applySortOrder();

    let visibleCount = 0;
    for (const item of items) {
      const hide =
        (terms.length > 0 && !matchesSearch(item.search, terms)) ||
        (onlySaved && !saved.has(item.slug)) ||
        (verified.checked && !item.verified) ||
        (categories.length > 0 && !categories.some((v) => item.categories.has(v))) ||
        (stages.length > 0 && !stages.some((v) => item.stages.has(v)));
      if (item.el.hidden !== hide) item.el.hidden = hide;
      if (!hide) visibleCount++;
    }

    emptyStateEl.hidden = visibleCount > 0;
    totalCountEl.textContent = visibleCount + " result" + (visibleCount === 1 ? "" : "s");
  }

  for (const btn of marks) {
    btn.onclick = () => {
      const id = btn.dataset.save!;
      const nowSaved = !saved.has(id);
      if (nowSaved) saved.add(id);
      else saved.delete(id);
      btn.setAttribute("aria-pressed", String(nowSaved));
      savedCountEl.textContent = String(marks.filter((b) => saved.has(b.dataset.save!)).length);
      try {
        localStorage.setItem(storageKey, JSON.stringify([...saved]));
      } catch {
        storageNoticeEl.hidden = false;
      }
      if (onlySaved) render(true);
    };
  }

  savedTab.onclick = () => {
    onlySaved = true;
    render(true);
  };
  allTab.onclick = () => {
    onlySaved = false;
    render(true);
  };
  clearFiltersBtn.onclick = () => {
    search.value = "";
    sort.value = "credit-desc";
    verified.checked = false;
    for (const c of checks) c.checked = false;
    render(true);
  };
  resetAllBtn.onclick = () => {
    onlySaved = false;
    clearFiltersBtn.click();
  };
  for (const c of [...checks, verified, sort]) c.onchange = () => render(true);
  search.oninput = () => render(false);

  for (const menu of menus) {
    document.addEventListener("click", (e) => {
      if (!menu.contains(e.target as Node)) menu.removeAttribute("open");
    });
    menu.addEventListener("keydown", (e) => {
      if ((e as KeyboardEvent).key === "Escape") {
        menu.removeAttribute("open");
        menu.querySelector("summary")?.focus();
      }
    });
  }

  if (saved.size > 0) syncSavedUI();

  const hasInitialState =
    onlySaved ||
    Boolean(search.value.trim()) ||
    verified.checked ||
    sort.value !== "credit-desc" ||
    checks.some((c) => c.checked) ||
    ["q", "category", "stage", "saved", "verified", "sort"].some((k) => params.has(k));

  if (hasInitialState) render(true);
}
