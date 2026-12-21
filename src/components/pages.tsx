import { useState, useEffect, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import { labels } from "../lib/labels";
import { guideMetas } from "../data/collections";
import { items, pricedItems } from "../lib/catalog";
import type { GuideDoc } from "../lib/guides";
import { useDeskAccount } from "../lib/account";
import { trackEvent } from "../lib/telemetry";

export interface MediaCreditRow {
  slug: string;
  name: string;
  websiteUrl: string;
  checkedAt: string;
}

export function GuidesIndex({ locale }: { locale: SiteLocale }) {
  const t = labels(locale);
  const isZh = locale === "zh" || locale === "zh-tw";
  return (
    <main className="dg-wrap dg-detail">
      <Link to="/" className="dg-back">← {t.back}</Link>
      <h1>{t.procurementGuides}</h1>
      <p className="dg-lead">{t.disclaimerBody}</p>
      <div className="dg-guide-list">
        {guideMetas.map((g) => (
          <article key={g.slug} className="dg-guide-row">
            <div>
              <span className="dg-muted dg-mono">{g.updatedAt} · {g.readMinutes} min</span>
              <h2><Link to="/$" params={{ _splat: `guides/${g.slug}` }}>{isZh ? g.titleZh : g.titleEn}</Link></h2>
              <p>{isZh ? g.summaryZh : g.summaryEn}</p>
            </div>
            <Link to="/$" params={{ _splat: `guides/${g.slug}` }} className="dg-btn-outline">{t.readGuide} →</Link>
          </article>
        ))}
      </div>
    </main>
  );
}

export function GuideReader({ guide, locale }: { guide: GuideDoc; locale: SiteLocale }) {
  const t = labels(locale);
  return (
    <main className="dg-wrap dg-detail">
      <Link to="/$" params={{ _splat: "guides" }} className="dg-back">← {t.procurementGuides}</Link>
      <article className="dg-article">
        <span className="dg-muted dg-mono">{guide.updatedAt} · {guide.readMinutes} min</span>
        <h1>{guide.title}</h1>
        <p className="dg-lead">{guide.summary}</p>
        {guide.intro.map((p, i) => <p key={i} className="dg-prose">{p}</p>)}
        {guide.sections.map((s, i) => (
          <section key={i} className="dg-section">
            <h2>{s.heading}</h2>
            {s.paragraphs.map((p, pi) => <p key={pi} className="dg-prose">{p}</p>)}
            {s.bullets && s.bullets.length > 0 && (
              <ul className="dg-list">{s.bullets.map((b, bi) => <li key={bi}>{b}</li>)}</ul>
            )}
          </section>
        ))}
        {guide.tables.length > 0 && (
          <section className="dg-section">
            <h2>{t.keyTables}</h2>
            {guide.tables.map((tbl, ti) => (
              <div key={ti} className="dg-table-wrap">
                <h3>{tbl.title}</h3>
                <table>
                  <thead><tr>{tbl.headers.map((h, hi) => <th key={hi}>{h}</th>)}</tr></thead>
                  <tbody>{tbl.rows.map((row, ri) => <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>)}</tbody>
                </table>
              </div>
            ))}
          </section>
        )}
        <section className="dg-section dg-case">
          <h2>{guide.caseStudy.title}</h2>
          {guide.caseStudy.paragraphs.map((p, i) => <p key={i} className="dg-prose">{p}</p>)}
        </section>
        <section className="dg-section">
          <h2>{t.faqs}</h2>
          <div className="dg-faqs">
            {guide.faqs.map((faq, i) => (
              <details key={i} className="dg-faq"><summary>{faq.q}</summary><p className="dg-prose">{faq.a}</p></details>
            ))}
          </div>
        </section>
        <section className="dg-section">
          <h2>{t.officialSources}</h2>
          <ul className="dg-list">
            {guide.sources.map((src, i) => (
              <li key={i}><a href={src.url} target="_blank" rel="noopener noreferrer">{src.label} ↗</a></li>
            ))}
          </ul>
        </section>
        <section className="dg-notice"><strong>{t.disclaimerTitle}:</strong> {t.disclaimerBody}</section>
      </article>
    </main>
  );
}

export function PricingPage({ locale }: { locale: SiteLocale }) {
  const t = labels(locale);
  const { account, startCheckout, startGoogleSignIn } = useDeskAccount();
  const [error, setError] = useState("");
  const [busyPlan, setBusyPlan] = useState<"pro" | "featured" | null>(null);
  const zh = locale === "zh" || locale === "zh-tw";

  // 与线上账户目录保持一致的原价与折后价（WELCOME25 75折，FOUNDER30 7折）
  const proRegular = 12;
  const proSale = "9";
  const featuredRegular = 29;
  const featuredSale = "20.30";
  const allAccessUrl = "https://windseed.app/pricing?from=desk-godwit-dir";

  useEffect(() => {
    trackEvent("pricing_view", "pricing");
  }, []);

  async function handleBuy(plan: "pro" | "featured") {
    setError("");
    setBusyPlan(plan);
    trackEvent("checkout_started", plan);
    const res = await startCheckout(plan);
    if (!res.ok) {
      setError(res.error ?? "Unable to start checkout.");
      setBusyPlan(null);
    }
  }

  return (
    <main className="dg-wrap dg-detail">
      <Link to="/" className="dg-back">← {t.back}</Link>
      <h1>{t.pricing}</h1>
      <p className="dg-lead">{t.wbFeat1}</p>

      {/* 未登录用户保留次级 Google 登录入口，便于已购用户恢复权益 */}
      {!account.loggedIn && (
        <section className="dg-signin-strip">
          <span>
            {zh
              ? "已购买完整工作簿？用 Google 登录即可恢复下载权限；新买家可直接免登录结账。"
              : "Already own Pro? Sign in with Google to restore access. New buyers can check out directly below."}
          </span>
          <button type="button" className="dg-btn-outline" onClick={() => startGoogleSignIn()}>
            {t.googleSignIn}
          </button>
        </section>
      )}

      <div className="dg-plans">
        <article className="dg-plan">
          <div className="dg-plan-body">
            <div className="dg-plan-head">
              <span className="dg-plan-kicker">{t.freeSampleTitle}</span>
            </div>
            <div className="dg-price-row">
              <strong className="dg-plan-price dg-mono">$0</strong>
            </div>
            <p className="dg-plan-sub">{t.freeDownload}</p>
            <ul className="dg-plan-list">
              <li>{t.wbFeat1}</li>
              <li>{t.freeSampleTitle}</li>
              <li>{t.wbFeat3}</li>
            </ul>
          </div>
          <div className="dg-plan-foot">
            <a href="/api/export/sample" className="dg-btn-outline dg-plan-cta" onClick={() => trackEvent("sample_download", "pricing")}>
              {t.downloadSample}
            </a>
          </div>
        </article>

        {/* Pro 套餐：原价 $12 划线，结账自动套用 WELCOME25 享 75 折（$9） */}
        <article className="dg-plan dg-plan-focus">
          <div className="dg-plan-body">
            <div className="dg-plan-head">
              <span className="dg-plan-kicker">{zh ? "Pro 完整工作簿" : "Pro Workbook"}</span>
              <span className="dg-promo-pill dg-mono">WELCOME25 · 25% OFF</span>
            </div>
            <div className="dg-price-row">
              <strong className="dg-plan-price dg-mono">${proSale}</strong>
              <span className="dg-plan-strike dg-mono">${proRegular}</span>
            </div>
            <p className="dg-plan-sub">
              {zh
                ? "一次买断 · 结账自动套用 WELCOME25 · 免登录直达收银台"
                : "One-time · WELCOME25 auto-applied · No sign-in needed before checkout"}
            </p>
            <ul className="dg-plan-list">
              <li>{t.wbFeat2}</li>
              <li>{t.wbFeat3}</li>
              <li>{t.wbFeat4}</li>
              <li>{t.wbFeat5}</li>
            </ul>
          </div>
          <div className="dg-plan-foot">
            {account.active ? (
              <a href="/api/export/workbook" className="dg-btn-primary dg-plan-cta" onClick={() => trackEvent("export_download", "pricing")}>
                {t.fullWorkbook} ({items.length})
              </a>
            ) : (
              // 免前置登录直接发起收银台结账
              <button type="button" className="dg-btn-primary dg-plan-cta" disabled={busyPlan === "pro"} onClick={() => handleBuy("pro")}>
                {busyPlan === "pro"
                  ? (zh ? "正在前往结账..." : "Opening checkout...")
                  : (zh ? `买断 Pro 工作簿 ($${proSale})` : `Unlock Pro — $${proSale}`)}
              </button>
            )}
            <p className="dg-plan-guarantee">
              {zh
                ? "14 天退款保障 · 支持银行卡 / Apple Pay / Google Pay"
                : "14-day refund guarantee · Instant checkout, no sign-in required"}
            </p>
          </div>
        </article>

        {/* 厂商优先收录套餐：原价 $29 划线，结账自动套用 FOUNDER30 享 7 折（$20.30） */}
        <article className="dg-plan">
          <div className="dg-plan-body">
            <div className="dg-plan-head">
              <span className="dg-plan-kicker">{zh ? "厂商优先精选" : "Featured Listing"}</span>
              <span className="dg-promo-pill dg-mono">FOUNDER30 · 30% OFF</span>
            </div>
            <div className="dg-price-row">
              <strong className="dg-plan-price dg-mono">${featuredSale}</strong>
              <span className="dg-plan-strike dg-mono">${featuredRegular}</span>
            </div>
            <p className="dg-plan-sub">
              {zh
                ? "一次买断 · 结账自动套用 FOUNDER30 · 免登录直接付款"
                : "One-time · FOUNDER30 auto-applied · No sign-in needed before checkout"}
            </p>
            <ul className="dg-plan-list">
              <li>{t.vendorFeat1}</li>
              <li>{t.vendorFeat2}</li>
              <li>{t.vendorFeat3}</li>
            </ul>
          </div>
          <div className="dg-plan-foot">
            {account.featuredActive ? (
              <Link to="/$" params={{ _splat: "submit" }} className="dg-btn-outline dg-plan-cta">
                {zh ? "已购优先精选 · 提交产品" : "Featured Active · Submit Tool"}
              </Link>
            ) : (
              <button type="button" className="dg-btn-outline dg-plan-cta" disabled={busyPlan === "featured"} onClick={() => handleBuy("featured")}>
                {busyPlan === "featured"
                  ? (zh ? "正在前往结账..." : "Opening checkout...")
                  : (zh ? `开通优先精选 ($${featuredSale})` : `Get Featured — $${featuredSale}`)}
              </button>
            )}
            <p className="dg-plan-guarantee">
              {zh
                ? "14 天退款保障 · 48 小时人工加急审核"
                : "14-day refund guarantee · 48-hour priority B2B review"}
            </p>
          </div>
        </article>
      </div>

      {error && <p className="dg-err dg-mt">{error}</p>}

      {/* 无边框纯底色 WindSeed 全站会员横幅（不提及 $9 一次性） */}
      <section className="dg-allaccess">
        <div className="dg-allaccess-copy">
          <div className="dg-plan-head" style={{ justifyContent: "flex-start" }}>
            <span className="dg-plan-kicker">{zh ? "WindSeed 全站通用会员" : "WindSeed All-Access Membership"}</span>
            <span className="dg-promo-pill dg-mono">{zh ? "省 57% · WELCOME25" : "Save 57% · WELCOME25"}</span>
          </div>
          <h2>
            {zh
              ? "WindSeed All-Access Membership — $6.19/mo（年付结账套用 WELCOME25）"
              : "WindSeed All-Access Membership — $6.19/mo billed yearly with WELCOME25"}
          </h2>
          <p>
            {zh
              ? "原价 $99/yr · 省 57% · 一次解锁 128 款总价值 $2,548 的 Pro 产品，包含 DeskGodwit Pro 及全线比价目录与商务工具。"
              : "$99/yr regular · Save 57% · unlocks 128 Pro products worth $2,548, including DeskGodwit Pro and every WindSeed research directory and calculator."}
          </p>
        </div>
        <a href={allAccessUrl} target="_blank" rel="noopener noreferrer" className="dg-btn-primary">
          {zh ? "查看全站会员 ($6.19/mo)" : "Get All-Access — $6.19/mo"}
        </a>
      </section>

      <p className="dg-note">{t.note}</p>
    </main>
  );
}

export function SubmitPage({ locale }: { locale: SiteLocale }) {
  const t = labels(locale);
  const { account, startGoogleSignIn, startCheckout } = useDeskAccount();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [topic, setTopic] = useState("Helpdesk & ticketing");
  const [summary, setSummary] = useState("");
  const [tier, setTier] = useState<"standard" | "badge" | "featured">("standard");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    if (!account.loggedIn) { startGoogleSignIn(); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify({ name, website, topic, summary, offer: "", tier }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
      if (!res.ok || !data.ok) { setErr(data.error ?? "Submission failed."); setBusy(false); return; }
      trackEvent("vendor_submitted", tier);
      if (tier === "featured" && data.id) {
        const pay = await startCheckout("featured", data.id);
        if (!pay.ok) setErr(pay.error ?? "Checkout failed.");
      } else {
        setMsg(t.submissionSaved); setName(""); setWebsite(""); setSummary("");
      }
    } catch { setErr("Network error."); }
    setBusy(false);
  }

  return (
    <main className="dg-wrap dg-detail">
      <Link to="/" className="dg-back">← {t.back}</Link>
      <h1>{t.submitOrClaim}</h1>
      <p className="dg-lead">{t.vendorFeat3}</p>
      {!account.loggedIn && (
        <div className="dg-mt"><button type="button" className="dg-btn-primary" onClick={() => startGoogleSignIn()}>{t.googleSignIn}</button></div>
      )}
      <form className="dg-form" onSubmit={onSubmit}>
        <label>{t.toolName}<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Example Helpdesk" /></label>
        <label>{t.officialWebsite}<input required type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://example.com/" /></label>
        <label>{t.category}<input required value={topic} onChange={(e) => setTopic(e.target.value)} /></label>
        <label>{t.shortDescription}<textarea required rows={4} minLength={10} maxLength={600} value={summary} onChange={(e) => setSummary(e.target.value)} /></label>
        <label>{t.listingTier}
          <div className="dg-radios">
            <label><input type="radio" name="tier" checked={tier === "standard"} onChange={() => setTier("standard")} /> {t.tierStandard}</label>
            <label><input type="radio" name="tier" checked={tier === "badge"} onChange={() => setTier("badge")} /> {t.tierBadge}</label>
            <label><input type="radio" name="tier" checked={tier === "featured"} onChange={() => setTier("featured")} /> {t.tierFeatured}</label>
          </div>
        </label>
        <button type="submit" className="dg-btn-primary" disabled={busy}>{t.sendSubmission}</button>
        {msg && <p className="dg-ok">{msg}</p>}
        {err && <p className="dg-err">{err}</p>}
      </form>
    </main>
  );
}

interface PresetRow { id: string; label: string; agents: number; tickets: number; ai_resolutions: number; billing_cycle: string; }
interface SubRow { id: string; name: string; tier: string; status: string; }

export function AccountPage({ locale }: { locale: SiteLocale }) {
  const t = labels(locale);
  const { account, startGoogleSignIn, signOut } = useDeskAccount();
  const [presets, setPresets] = useState<PresetRow[]>([]);
  const [subs, setSubs] = useState<SubRow[]>([]);
  const [labelText, setLabelText] = useState("Q1 8-agent stack");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!account.loggedIn) return;
    fetch("/api/presets", { credentials: "include" }).then((r) => (r.ok ? (r.json() as Promise<{ items?: PresetRow[] }>) : { items: [] })).then((d) => setPresets(d.items ?? [])).catch(() => {});
    fetch("/api/submissions", { credentials: "include" }).then((r) => (r.ok ? (r.json() as Promise<{ items?: SubRow[] }>) : { items: [] })).then((d) => setSubs(d.items ?? [])).catch(() => {});
  }, [account.loggedIn]);

  async function savePreset() {
    setNote("");
    const res = await fetch("/api/presets", {
      method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
      body: JSON.stringify({ label: labelText, agents: 8, tickets: 1200, aiResolutions: 300, billingCycle: "annual", slugs: ["intercom", "gorgias"] }),
    });
    const d = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!res.ok || !d.ok) { setNote(d.error ?? "Unlock Pro to save budgets."); return; }
    trackEvent("budget_saved", "account");
    const list = (await fetch("/api/presets", { credentials: "include" }).then((r) => r.json())) as { items?: PresetRow[] };
    setPresets(list.items ?? []);
  }

  return (
    <main className="dg-wrap dg-detail">
      <Link to="/" className="dg-back">← {t.back}</Link>
      <h1>{t.account}</h1>
      {!account.loggedIn ? (
        <div className="dg-mt">
          <p className="dg-lead">{t.wbFeat5}</p>
          <button type="button" className="dg-btn-primary dg-mt" onClick={() => startGoogleSignIn()}>{t.googleSignIn}</button>
        </div>
      ) : (
        <div>
          <section className="dg-acct-bar">
            <div><strong>{account.email}</strong><p className="dg-muted">Plan: {account.active ? "Pro Workbook" : "Free"}</p></div>
            <button type="button" className="dg-btn-outline" onClick={signOut}>{t.signOut}</button>
          </section>
          <section className="dg-section">
            <h2>{t.savedBudgets}</h2>
            <div className="dg-preset-row">
              <input value={labelText} onChange={(e) => setLabelText(e.target.value)} aria-label={t.presetName} />
              <button type="button" className="dg-btn-primary" onClick={savePreset}>{t.saveCurrentBudget}</button>
            </div>
            {note && <p className="dg-err">{note}</p>}
            {presets.length === 0 ? <p className="dg-muted">{t.noSavedBudgets}</p> : (
              <ul className="dg-list">{presets.map((p) => <li key={p.id}><strong>{p.label}</strong> · {p.agents} {t.agents} · {p.tickets} {t.tickets} · {p.ai_resolutions} AI ({p.billing_cycle})</li>)}</ul>
            )}
          </section>
          <section className="dg-section">
            <h2>{t.yourSubmissions}</h2>
            {subs.length === 0 ? <p className="dg-muted">{t.noSubmissions}</p> : (
              <ul className="dg-list">{subs.map((s) => <li key={s.id}><strong>{s.name}</strong> · {s.tier} · {s.status}</li>)}</ul>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

export function PolicyPage({ kind, locale, credits = [] }: { kind: "privacy" | "terms" | "refund" | "media-credits"; locale: SiteLocale; credits?: MediaCreditRow[] }) {
  const t = labels(locale);
  if (kind === "media-credits") {
    return (
      <main className="dg-wrap dg-detail">
        <Link to="/" className="dg-back">← {t.back}</Link>
        <h1>{t.mediaCredits}</h1>
        <p className="dg-prose">Icons and homepage previews identify {items.length} listed support tools ({pricedItems.length} with verified published pricing). Submit an update request if your team wants a refreshed asset.</p>
        <div className="dg-table-wrap">
          <table>
            <thead><tr><th>Tool</th><th>Official URL</th><th>Checked</th></tr></thead>
            <tbody>{credits.map((r) => <tr key={r.slug}><td>{r.name}</td><td><a href={r.websiteUrl} target="_blank" rel="noopener noreferrer">{r.websiteUrl}</a></td><td className="dg-mono">{r.checkedAt}</td></tr>)}</tbody>
          </table>
        </div>
      </main>
    );
  }
  const map = {
    privacy: { title: t.privacy, paras: ["DeskGodwit stores only the minimal data required for Google sign-in sessions, saved budget presets, vendor submissions, and privacy-preserving aggregate counts.", "Payments are processed directly by Dodo Payments via Windseed. We do not sell customer lists."] },
    terms: { title: t.terms, paras: [t.disclaimerBody, "Published prices reflect public vendor pages checked on 2026-12-20. Vendors may change tiers or AI overage rates at any time."] },
    refund: { title: t.refund, paras: ["The $12 regular ($9 with WELCOME25) Excel workbook is immediately downloadable and covered by a 14-day refund guarantee if the file fails to open or differs materially from its description.", "The $29 regular ($20.30 with FOUNDER30) vendor priority review covers 48-hour editorial processing and is covered by our 14-day refund guarantee if declined prior to publication."] },
  }[kind];
  return (
    <main className="dg-wrap dg-detail">
      <Link to="/" className="dg-back">← {t.back}</Link>
      <h1>{map.title}</h1>
      {map.paras.map((p, i) => <p key={i} className="dg-prose">{p}</p>)}
    </main>
  );
}
