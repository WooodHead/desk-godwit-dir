import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import {
  items,
  categories,
  findProducts,
  estimateSupportCost,
  toggleProduct,
  getMedia,
  relatedItems,
  formatUsd,
  billingUnitKey,
  pricedItems,
  type Product,
} from "../lib/catalog";
import type { ComparisonPair, SupportScenario } from "../data/collections";
import { labels, categoryLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

const storageKey = "desk-godwit-shortlist";
const FEATURED_PAIRS: ComparisonPair[] = [
  { slug: "intercom-vs-helpscout", a: "intercom", b: "helpscout", focusEn: "Fin AI $0.99/outcome vs Envoy AI $0.75/resolution", focusZh: "按 AI 解决结果 0.99 美元与 0.75 美元对比" },
  { slug: "gorgias-vs-freshdesk", a: "gorgias", b: "freshdesk", focusEn: "Ticket-volume tiers vs per-agent Growth seats", focusZh: "按月工单量档位与按坐席年付对比" },
  { slug: "crisp-vs-intercom", a: "crisp", b: "intercom", focusEn: "Flat workspace tiers vs per-seat + AI add-on", focusZh: "工作区一口价与按坐席加 AI 计费对比" },
  { slug: "front-vs-missive", a: "front", b: "missive", focusEn: "Team inbox $25/seat + AI vs $14/user mail", focusZh: "团队共享收件箱与轻量协作邮箱对比" },
  { slug: "freshdesk-vs-chatwoot", a: "freshdesk", b: "chatwoot", focusEn: "Managed Freshdesk seats vs Chatwoot cloud/OSS", focusZh: "托管坐席收费与开源自托管选项对比" },
  { slug: "reamaze-vs-gorgias", a: "reamaze", b: "gorgias", focusEn: "Per-user + $0.85 AI overage vs ticket blocks", focusZh: "按用户加 AI 超额费与按工单封顶对比" },
];

function useShortlist() {
  const [selected, setSelected] = useState<string[]>([]);
  useEffect(() => {
    try {
      const raw: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(raw)) {
        setSelected(
          raw.filter((v): v is string => typeof v === "string" && items.some((i) => i.slug === v)).slice(0, 3),
        );
      }
    } catch {}
  }, []);
  function change(next: string[]) {
    setSelected(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  }
  return {
    selected,
    change,
    toggle: (slug: string) => {
      const adding = !selected.includes(slug);
      change(toggleProduct(selected, slug));
      if (adding) trackEvent("compare_added", slug);
    },
  };
}

function ToolLogo({ item, size = 34 }: { item: Product; size?: number }) {
  const media = getMedia(item.slug);
  if (media.logo) {
    return (
      <img
        className="dg-logo"
        src={media.logo}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
      />
    );
  }
  const initials = item.name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
  return (
    <span className="dg-monogram" style={{ width: size, height: size }} aria-hidden="true">
      {initials}
    </span>
  );
}

function productLink(item: Product) {
  return { to: "/$" as const, params: { _splat: `tools/${item.slug}` } };
}

function RateBadge({ item, locale }: { item: Product; locale: SiteLocale }) {
  const t = labels(locale);
  if (!item.verifiedPrice) return <span className="dg-muted">{t.unreviewed}</span>;
  const key = billingUnitKey(item.verifiedPrice) as keyof typeof t;
  return (
    <span className="dg-rate">
      <span className="dg-mono">
        {item.verifiedPrice.kind === "free-oss" ? "$0" : formatUsd(item.verifiedPrice.amount)}
      </span>
      <small> {t[key]}</small>
    </span>
  );
}

interface DiscoveredItem {
  slug: string;
  name: string;
  website: string;
  topic: string;
  stars: number;
  sourceUpdatedAt: string;
}

export function Directory({ locale }: { locale: SiteLocale }) {
  const t = labels(locale);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [onlyPriced, setOnlyPriced] = useState(false);
  const [onlyOss, setOnlyOss] = useState(false);
  const [agents, setAgents] = useState(6);
  const [tickets, setTickets] = useState(1200);
  const [aiRes, setAiRes] = useState(300);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [discovered, setDiscovered] = useState<DiscoveredItem[]>([]);
  const { selected, change, toggle } = useShortlist();

  useEffect(() => {
    trackEvent("directory_visit", "home");
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: DiscoveredItem[] }>) : null))
      .then((d) => {
        if (d?.items?.length) setDiscovered(d.items.slice(0, 8));
      })
      .catch(() => {});
  }, []);

  const results = findProducts(search, category, onlyPriced, onlyOss);
  const isZh = locale === "zh" || locale === "zh-tw";

  return (
    <main className="dg-wrap">
      <section className="dg-hero">
        <div className="dg-hero-copy">
          <h1>{t.title}</h1>
          <p className="dg-lead">{t.intro}</p>
        </div>
        <div className="dg-hero-cta">
          <a
            className="dg-btn-primary"
            href={`/api/export/sample?agents=${agents}&tickets=${tickets}&ai=${aiRes}&cycle=${cycle}`}
            onClick={() => trackEvent("sample_download", "hero")}
          >
            {t.downloadSample}
          </a>
          <Link to="/$" params={{ _splat: "pricing" }} className="dg-btn-outline">
            {t.fullWorkbook}
          </Link>
        </div>
      </section>

      <section className="dg-command-strip" aria-label={t.annual}>
        <label className="dg-param">
          <span>{t.agents}</span>
          <input
            type="number"
            min="1"
            max="500"
            value={agents}
            onChange={(e) => {
              setAgents(Math.max(1, Math.min(500, Number(e.target.value) || 1)));
              trackEvent("budget_changed", "agents");
            }}
          />
        </label>
        <label className="dg-param">
          <span>{t.tickets}</span>
          <input
            type="number"
            min="1"
            max="100000"
            step="50"
            value={tickets}
            onChange={(e) => {
              setTickets(Math.max(1, Math.min(100000, Number(e.target.value) || 1)));
              trackEvent("budget_changed", "tickets");
            }}
          />
        </label>
        <label className="dg-param">
          <span>{t.aiRes}</span>
          <input
            type="number"
            min="0"
            max="50000"
            step="50"
            value={aiRes}
            onChange={(e) => {
              setAiRes(Math.max(0, Math.min(50000, Number(e.target.value) || 0)));
              trackEvent("budget_changed", "ai");
            }}
          />
        </label>
        <div className="dg-param">
          <span>{t.billingCycle}</span>
          <div className="dg-cycle-switch" role="group">
            <button type="button" className={cycle === "annual" ? "active" : ""} onClick={() => setCycle("annual")}>
              {t.cycleAnnual}
            </button>
            <button type="button" className={cycle === "monthly" ? "active" : ""} onClick={() => setCycle("monthly")}>
              {t.cycleMonthly}
            </button>
          </div>
        </div>
      </section>

      <section className="dg-deck">
        <div className="dg-toolbar">
          <label className="dg-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (e.target.value.length === 2) trackEvent("search_used", "home");
              }}
              placeholder={t.search}
              aria-label={t.search}
            />
          </label>
          <div className="dg-toggle-group">
            <button type="button" className={onlyPriced ? "dg-chip active" : "dg-chip"} aria-pressed={onlyPriced} onClick={() => setOnlyPriced((v) => !v)}>
              {t.verifiedOnly} ({pricedItems.length})
            </button>
            <button type="button" className={onlyOss ? "dg-chip active" : "dg-chip"} aria-pressed={onlyOss} onClick={() => setOnlyOss((v) => !v)}>
              {t.ossOnly}
            </button>
            <span className="dg-count dg-mono">{results.length}</span>
          </div>
        </div>

        <div className="dg-cats" aria-label={t.category}>
          <button type="button" className={!category ? "active" : ""} onClick={() => setCategory("")}>
            {t.all}
          </button>
          {categories.map((cat) => (
            <button key={cat} type="button" className={category === cat ? "active" : ""} onClick={() => setCategory(cat)}>
              {categoryLabel(cat, locale)}
            </button>
          ))}
        </div>

        <div className="dg-qhead">
          <span>{t.details}</span>
          <span>{t.plan}</span>
          <span className="dg-right">{t.baseAnnual}</span>
          <span className="dg-right">{t.aiAddon}</span>
          <span className="dg-right">{t.annual}</span>
          <span className="dg-center">{t.compare}</span>
        </div>

        {results.map((item) => {
          const est = estimateSupportCost(item, agents, tickets, aiRes, cycle);
          return (
            <article className="dg-row" key={item.slug}>
              <div className="dg-ident">
                <ToolLogo item={item} size={34} />
                <div className="dg-name">
                  <Link {...productLink(item)} onClick={() => trackEvent("tool_opened", item.slug)}>
                    {item.name}
                  </Link>
                  <span>
                    {categoryLabel(item.category, locale)}
                    {item.openSource && item.category !== "Open source" ? ` · ${t.freeOss}` : ""}
                  </span>
                </div>
              </div>
              <div className="dg-col-plan">
                <RateBadge item={item} locale={locale} />
              </div>
              <div className="dg-col-num dg-mono dg-hide-sm">
                {est.baseAnnualUsd !== null ? formatUsd(est.baseAnnualUsd) : "—"}
              </div>
              <div className="dg-col-num dg-mono dg-hide-sm">
                {est.aiAnnualUsd > 0 ? (
                  <span className="dg-ai-flag">+{formatUsd(est.aiAnnualUsd)}</span>
                ) : (
                  <span className="dg-muted">$0</span>
                )}
              </div>
              <div className="dg-col-total dg-mono">
                {est.totalAnnualUsd !== null ? (
                  <strong>{formatUsd(est.totalAnnualUsd)}</strong>
                ) : (
                  <span className="dg-muted">—</span>
                )}
              </div>
              <input
                type="checkbox"
                checked={selected.includes(item.slug)}
                disabled={selected.length === 3 && !selected.includes(item.slug)}
                onChange={() => toggle(item.slug)}
                aria-label={`${t.compare} ${item.name}`}
              />
            </article>
          );
        })}
        {results.length === 0 && <p className="dg-empty">{t.empty}</p>}
      </section>

      <section className="dg-band">
        <div className="dg-band-head">
          <h2>{t.headToHead}</h2>
          <Link to="/$" params={{ _splat: "compare" }}>{t.compare} →</Link>
        </div>
        <div className="dg-grid">
          {FEATURED_PAIRS.map((pair) => (
            <Link key={pair.slug} to="/$" params={{ _splat: `compare/${pair.slug}` }} className="dg-link-row">
              <strong>
                {items.find((x) => x.slug === pair.a)?.name} vs {items.find((x) => x.slug === pair.b)?.name}
              </strong>
              <span>{isZh ? pair.focusZh : pair.focusEn}</span>
            </Link>
          ))}
        </div>
      </section>

      {discovered.length > 0 && (
        <section className="dg-band">
          <div className="dg-band-head">
            <h2>{t.discoveredHeading}</h2>
            <span className="dg-muted">{t.autoIndexed} · {t.unclaimed}</span>
          </div>
          <div className="dg-grid">
            {discovered.map((repo) => (
              <div key={repo.slug} className="dg-link-row">
                <a href={repo.website} target="_blank" rel="nofollow noopener noreferrer">
                  <strong>{repo.name}</strong>
                </a>
                <span>{repo.topic}</span>
                <small className="dg-muted dg-mono">★ {repo.stars} · {repo.sourceUpdatedAt}</small>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="dg-notice">
        <strong>{t.disclaimerTitle}:</strong> {t.disclaimerBody}
      </section>

      {selected.length > 0 && (
        <div className="dg-float-bar" role="region" aria-label={t.shortlist}>
          <span>{selected.length}/3 {t.shortlist}</span>
          <div className="dg-float-actions">
            <button type="button" className="dg-float-clear" onClick={() => change([])}>{t.clear}</button>
            <Link to="/$" params={{ _splat: "compare" }} className="dg-btn-primary" onClick={() => trackEvent("compare_opened", "bar")}>
              {t.compare} →
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}

export function Detail({ item, locale }: { item: Product; locale: SiteLocale }) {
  const t = labels(locale);
  const { selected, toggle } = useShortlist();
  const [agents, setAgents] = useState(6);
  const [tickets, setTickets] = useState(1200);
  const [aiRes, setAiRes] = useState(300);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const media = getMedia(item.slug);
  const est = estimateSupportCost(item, agents, tickets, aiRes, cycle);
  const related = relatedItems(item, 6);

  return (
    <main className="dg-wrap dg-detail">
      <Link to="/" className="dg-back">← {t.back}</Link>
      <section className="dg-detail-head">
        <div className="dg-ident-lg">
          <ToolLogo item={item} size={52} />
          <div>
            <h1>{item.name}</h1>
            <p className="dg-lead">
              {item.officialTitle.trim().toLowerCase() === item.name.trim().toLowerCase()
                ? categoryLabel(item.category, locale)
                : item.officialTitle}
            </p>
          </div>
        </div>
        <div className="dg-hero-cta">
          <a className="dg-btn-primary" href={item.websiteUrl} target="_blank" rel="noopener noreferrer">
            {t.visit} ↗
          </a>
          <button
            type="button"
            className="dg-btn-outline"
            disabled={selected.length === 3 && !selected.includes(item.slug)}
            onClick={() => toggle(item.slug)}
          >
            {selected.includes(item.slug) ? t.remove : t.shortlist}
          </button>
        </div>
      </section>

      <section className="dg-command-strip">
        <label className="dg-param">
          <span>{t.agents}</span>
          <input type="number" min="1" max="500" value={agents} onChange={(e) => setAgents(Math.max(1, Math.min(500, Number(e.target.value) || 1)))} />
        </label>
        <label className="dg-param">
          <span>{t.tickets}</span>
          <input type="number" min="1" max="100000" step="50" value={tickets} onChange={(e) => setTickets(Math.max(1, Math.min(100000, Number(e.target.value) || 1)))} />
        </label>
        <label className="dg-param">
          <span>{t.aiRes}</span>
          <input type="number" min="0" max="50000" step="50" value={aiRes} onChange={(e) => setAiRes(Math.max(0, Math.min(50000, Number(e.target.value) || 0)))} />
        </label>
        <div className="dg-param dg-est-box">
          <span>{t.annual}</span>
          <strong className="dg-est-val dg-mono">
            {est.totalAnnualUsd === null ? t.quote : `${formatUsd(est.totalAnnualUsd)} / yr`}
          </strong>
          <small className="dg-muted">
            {t.baseAnnual}: {est.baseAnnualUsd === null ? "—" : formatUsd(est.baseAnnualUsd)} · {t.aiAddon}: {formatUsd(est.aiAnnualUsd)}
          </small>
        </div>
      </section>

      <div className="dg-detail-grid">
        <figure className="dg-preview">
          <img src={media.preview} alt={`${item.name} website preview`} width={640} height={380} />
        </figure>
        <div className="dg-sheet">
          <h2>{t.details}</h2>
          <dl>
            <dt>{t.category}</dt><dd>{categoryLabel(item.category, locale)}</dd>
            <dt>{t.checked}</dt><dd className="dg-mono">{item.checkedAt}</dd>
            <dt>{t.plan}</dt><dd><RateBadge item={item} locale={locale} /><small className="dg-block dg-muted">{est.planLabel}</small></dd>
            <dt>{t.billingCycle}</dt>
            <dd>
              <div className="dg-cycle-switch">
                <button type="button" className={cycle === "annual" ? "active" : ""} onClick={() => setCycle("annual")}>{t.cycleAnnual}</button>
                <button type="button" className={cycle === "monthly" ? "active" : ""} onClick={() => setCycle("monthly")}>{t.cycleMonthly}</button>
              </div>
            </dd>
            {item.pricingUrl && (
              <>
                <dt>{t.priceSource}</dt>
                <dd><a href={item.pricingUrl} target="_blank" rel="noopener noreferrer">{item.pricingUrl}</a></dd>
              </>
            )}
            <dt>{t.source}</dt>
            <dd><a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.sourceUrl}</a></dd>
          </dl>
          <p className="dg-note">{est.note} {t.note}</p>
          <Link to="/$" params={{ _splat: "submit" }} className="dg-inline-link" onClick={() => trackEvent("claim_clicked", item.slug)}>
            {t.claimListing} →
          </Link>
        </div>
      </div>

      {related.length > 0 && (
        <section className="dg-band">
          <h2>{t.relatedTools}</h2>
          <div className="dg-grid">
            {related.map((r) => (
              <Link key={r.slug} {...productLink(r)} className="dg-link-row">
                <strong>{r.name}</strong>
                <span>{categoryLabel(r.category, locale)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export function Compare({ locale, pair, allPairs = FEATURED_PAIRS }: { locale: SiteLocale; pair?: ComparisonPair; allPairs?: ComparisonPair[] }) {
  const t = labels(locale);
  const { selected, toggle } = useShortlist();
  const [agents, setAgents] = useState(6);
  const [tickets, setTickets] = useState(1200);
  const [aiRes, setAiRes] = useState(300);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const active = pair ? [pair.a, pair.b] : selected;
  const isZh = locale === "zh" || locale === "zh-tw";

  return (
    <main className="dg-wrap dg-detail">
      <Link to="/" className="dg-back">← {t.back}</Link>
      <h1>{pair ? `${items.find((x) => x.slug === pair.a)?.name} vs ${items.find((x) => x.slug === pair.b)?.name}` : t.comparison}</h1>
      {pair && <p className="dg-lead">{isZh ? pair.focusZh : pair.focusEn}</p>}

      <section className="dg-command-strip">
        <label className="dg-param"><span>{t.agents}</span><input type="number" min="1" max="500" value={agents} onChange={(e) => setAgents(Math.max(1, Math.min(500, Number(e.target.value) || 1)))} /></label>
        <label className="dg-param"><span>{t.tickets}</span><input type="number" min="1" max="100000" step="50" value={tickets} onChange={(e) => setTickets(Math.max(1, Math.min(100000, Number(e.target.value) || 1)))} /></label>
        <label className="dg-param"><span>{t.aiRes}</span><input type="number" min="0" max="50000" step="50" value={aiRes} onChange={(e) => setAiRes(Math.max(0, Math.min(50000, Number(e.target.value) || 0)))} /></label>
        <div className="dg-param"><span>{t.billingCycle}</span><div className="dg-cycle-switch"><button type="button" className={cycle === "annual" ? "active" : ""} onClick={() => setCycle("annual")}>{t.cycleAnnual}</button><button type="button" className={cycle === "monthly" ? "active" : ""} onClick={() => setCycle("monthly")}>{t.cycleMonthly}</button></div></div>
      </section>

      <div className="dg-deck">
        {active.map((slug) => {
          const item = items.find((r) => r.slug === slug);
          if (!item) return null;
          const est = estimateSupportCost(item, agents, tickets, aiRes, cycle);
          return (
            <article className="dg-compare-row" key={slug}>
              <div className="dg-ident">
                <ToolLogo item={item} size={40} />
                <div className="dg-name">
                  <Link {...productLink(item)}>{item.name}</Link>
                  <span>{categoryLabel(item.category, locale)}</span>
                </div>
              </div>
              <div className="dg-mono"><small className="dg-muted dg-block">{t.baseAnnual}</small>{est.baseAnnualUsd === null ? "—" : formatUsd(est.baseAnnualUsd)}</div>
              <div className="dg-mono"><small className="dg-muted dg-block">{t.aiAddon}</small>{formatUsd(est.aiAnnualUsd)}</div>
              <div className="dg-mono"><small className="dg-muted dg-block">{t.annual}</small><strong>{est.totalAnnualUsd === null ? t.quote : formatUsd(est.totalAnnualUsd)}</strong></div>
              {pair ? (
                <a href={item.websiteUrl} target="_blank" rel="noopener noreferrer" className="dg-btn-outline">{t.visit} ↗</a>
              ) : (
                <button type="button" className="dg-btn-outline" onClick={() => toggle(slug)}>{t.remove}</button>
              )}
            </article>
          );
        })}
        {active.length === 0 && <p className="dg-empty">{t.choose}</p>}
      </div>
      <p className="dg-note">{t.note}</p>

      <section className="dg-band">
        <h2>{t.headToHead}</h2>
        <div className="dg-grid">
          {allPairs.map((cp) => (
            <Link key={cp.slug} to="/$" params={{ _splat: `compare/${cp.slug}` }} className="dg-link-row">
              <strong>{items.find((x) => x.slug === cp.a)?.name} vs {items.find((x) => x.slug === cp.b)?.name}</strong>
              <span>{isZh ? cp.focusZh : cp.focusEn}</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

export function BudgetIndex({ locale, scenario, allScenarios = [] }: { locale: SiteLocale; scenario?: SupportScenario; allScenarios?: SupportScenario[] }) {
  const t = labels(locale);
  const isZh = locale === "zh" || locale === "zh-tw";

  if (scenario) {
    const tool = items.find((x) => x.slug === scenario.toolSlug);
    const before = tool ? estimateSupportCost(tool, scenario.agentsBefore, scenario.ticketsBefore, scenario.aiBefore, "annual") : null;
    const after = tool ? estimateSupportCost(tool, scenario.agentsAfter, scenario.ticketsAfter, scenario.aiAfter, "annual") : null;
    const delta = before?.totalAnnualUsd != null && after?.totalAnnualUsd != null ? after.totalAnnualUsd - before.totalAnnualUsd : null;
    return (
      <main className="dg-wrap dg-detail">
        <Link to="/$" params={{ _splat: "budget" }} className="dg-back">← {t.budgets}</Link>
        <h1>{isZh ? scenario.titleZh : scenario.titleEn}</h1>
        <p className="dg-lead">{isZh ? scenario.takeawayZh : scenario.takeawayEn}</p>
        <div className="dg-metrics">
          <div>
            <small>{t.before}</small>
            <strong className="dg-mono">{before?.totalAnnualUsd != null ? `${formatUsd(before.totalAnnualUsd)} / yr` : t.quote}</strong>
            <span>{scenario.agentsBefore} {t.agents} · {scenario.ticketsBefore} {t.tickets} · {scenario.aiBefore} AI</span>
          </div>
          <div>
            <small>{t.after}</small>
            <strong className="dg-mono">{after?.totalAnnualUsd != null ? `${formatUsd(after.totalAnnualUsd)} / yr` : t.quote}</strong>
            <span>{scenario.agentsAfter} {t.agents} · {scenario.ticketsAfter} {t.tickets} · {scenario.aiAfter} AI</span>
          </div>
          <div>
            <small>{t.annualDelta}</small>
            <strong className={`dg-mono ${delta && delta > 0 ? "dg-ai-flag" : ""}`}>
              {delta !== null ? `${delta >= 0 ? "+" : ""}${formatUsd(delta)}` : "—"}
            </strong>
          </div>
        </div>
        {tool && (
          <div className="dg-hero-cta">
            <Link {...productLink(tool)} className="dg-btn-primary">{tool.name} →</Link>
            <Link to="/$" params={{ _splat: "pricing" }} className="dg-btn-outline">{t.fullWorkbook}</Link>
          </div>
        )}
        <p className="dg-note">{t.note}</p>
      </main>
    );
  }

  return (
    <main className="dg-wrap dg-detail">
      <Link to="/" className="dg-back">← {t.back}</Link>
      <h1>{t.cliffScenarios}</h1>
      <p className="dg-lead">{t.note}</p>
      <div className="dg-grid dg-mt">
        {allScenarios.map((s) => (
          <Link key={s.slug} to="/$" params={{ _splat: `budget/${s.slug}` }} className="dg-link-row">
            <strong>{isZh ? s.titleZh : s.titleEn}</strong>
            <span>{isZh ? s.takeawayZh : s.takeawayEn}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}

export function Missing() {
  return (
    <main className="dg-wrap dg-detail">
      <h1>Page not found</h1>
      <p className="dg-lead">That helpdesk listing or guide URL could not be found.</p>
      <Link to="/" className="dg-btn-primary">Return to directory</Link>
    </main>
  );
}
