import { estimateSupportCost, items, pricedItems, type Product } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

export function buildSupportWorkbook(opts: {
  sampleOnly: boolean;
  agents?: number;
  tickets?: number;
  aiResolutions?: number;
  billingCycle?: "annual" | "monthly";
}): Uint8Array {
  const agents = Math.max(1, Math.min(500, Math.round(opts.agents ?? 8) || 8));
  const tickets = Math.max(1, Math.min(100000, Math.round(opts.tickets ?? 1200) || 1200));
  const aiRes = Math.max(0, Math.min(50000, Math.round(opts.aiResolutions ?? 300) || 0));
  const cycle = opts.billingCycle ?? "annual";

  const selectedPriced: Product[] = opts.sampleOnly ? pricedItems.slice(0, 10) : pricedItems;
  const selectedAll: Product[] = opts.sampleOnly ? pricedItems.slice(0, 10) : items;

  const inputsSheet: Sheet = {
    name: "Inputs",
    widths: [30, 18, 46],
    rows: [
      [{ v: "Parameter", s: 1 }, { v: "Value", s: 1 }, { v: "Notes", s: 1 }],
      [{ v: "Support agents (seats)" }, { v: agents, s: 4 }, { v: "Change B2 to recalculate per-seat and workspace tiers." }],
      [{ v: "Monthly tickets" }, { v: tickets, s: 4 }, { v: "Change B3 to recalculate ticket-volume plans (e.g. Gorgias)." }],
      [{ v: "Monthly AI resolutions" }, { v: aiRes, s: 4 }, { v: "Change B4 to recalculate AI add-on / per-outcome fees." }],
      [{ v: "Monthly uplift factor" }, { v: cycle === "monthly" ? 1.18 : 1, s: 4 }, { v: "1.00 = annual billing, 1.18 = monthly uplift estimate." }],
      [{ v: "Edition" }, { v: opts.sampleOnly ? "Free Sample (10 tools)" : `Full Pro (${items.length} tools)` }, { v: "Verified public vendor pages checked 2026-12-20." }],
      [{ v: "Disclaimer" }, { v: "Estimate only" }, { v: "USD estimates exclude add-ons and taxes. Written vendor quotes govern." }],
    ],
  };

  const tcoRows: Cell[][] = [
    [
      { v: "Tool", s: 1 },
      { v: "Category", s: 1 },
      { v: "Billing Model", s: 1 },
      { v: "Base Rate (USD)", s: 1 },
      { v: "Base Annual (USD)", s: 1 },
      { v: "AI Add-on Annual (USD)", s: 1 },
      { v: "Total Annual (USD)", s: 1 },
      { v: "Notes", s: 1 },
    ],
  ];

  selectedPriced.forEach((item, idx) => {
    const r = idx + 2;
    const rate = item.verifiedPrice!;
    const est = estimateSupportCost(item, agents, tickets, aiRes, cycle);

    let baseFormula = `${rate.amount}*12`;
    if (rate.kind === "free-oss") {
      baseFormula = "0";
    } else if (rate.kind === "per-seat") {
      baseFormula = rate.annualBilling
        ? `D${r}*Inputs!$B$2*Inputs!$B$5*12`
        : `D${r}*Inputs!$B$2*12`;
    } else if (rate.kind === "ticket-tier") {
      const [t1, t2, t3, t4] = rate.tiers;
      baseFormula = `IF(Inputs!$B$3<=${t1.maxTickets},${t1.monthly}*12,IF(Inputs!$B$3<=${t2.maxTickets},${t2.monthly}*12,IF(Inputs!$B$3<=${t3.maxTickets},${t3.monthly}*12,IF(Inputs!$B$3<=${t4.maxTickets},${t4.monthly}*12,"Quote"))))`;
    } else if (rate.kind === "workspace-tier") {
      const [t1, t2, t3, t4] = rate.tiers;
      baseFormula = `IF(Inputs!$B$2<=${t1.maxAgents},${t1.monthly}*12,IF(Inputs!$B$2<=${t2.maxAgents},${t2.monthly}*12,IF(Inputs!$B$2<=${t3.maxAgents},${t3.monthly}*12,IF(Inputs!$B$2<=${t4.maxAgents},${t4.monthly}*12,"Quote"))))`;
    } else if (rate.annualBilling) {
      baseFormula = `D${r}*Inputs!$B$5*12`;
    }

    let aiFormula = "0";
    if (rate.aiPerRes) {
      aiFormula = `Inputs!$B$4*${rate.aiPerRes}*12`;
    } else if (rate.aiCopilotPerAgent) {
      aiFormula = `IF(Inputs!$B$4>0,Inputs!$B$2*${rate.aiCopilotPerAgent}*12,0)`;
    }

    const totalFormula = `IF(ISNUMBER(E${r}),E${r}+F${r},"Quote")`;

    tcoRows.push([
      { v: item.name },
      { v: item.category },
      { v: rate.kind },
      { v: rate.amount, s: 2 },
      { f: baseFormula, v: est.baseAnnualUsd ?? "Quote", s: 2 },
      { f: aiFormula, v: est.aiAnnualUsd, s: 2 },
      { f: totalFormula, v: est.totalAnnualUsd ?? "Quote", s: 3 },
      { v: est.note },
    ]);
  });

  const lastTco = tcoRows.length;
  tcoRows.push([
    { v: "Lowest Quoted Total", s: 4 },
    { v: "" }, { v: "" }, { v: "" }, { v: "" }, { v: "" },
    { f: `MIN(G2:G${lastTco})`, v: 0, s: 3 },
    { v: "Lowest numeric total annual cost in this sheet." },
  ]);

  const tcoSheet: Sheet = {
    name: "Annual TCO Model",
    widths: [24, 22, 16, 15, 18, 20, 18, 44],
    rows: tcoRows,
  };

  const allSheet: Sheet = {
    name: opts.sampleOnly ? "Sample Tools (10)" : `All ${items.length} Tools`,
    widths: [24, 22, 12, 18, 36, 13, 48],
    rows: [
      [
        { v: "Name", s: 1 }, { v: "Category", s: 1 }, { v: "Open Source", s: 1 },
        { v: "Pricing Status", s: 1 }, { v: "Website", s: 1 }, { v: "Checked", s: 1 },
        { v: "Official Summary", s: 1 },
      ],
      ...selectedAll.map((item) => [
        { v: item.name }, { v: item.category }, { v: item.openSource ? "Yes" : "No" },
        { v: item.verifiedPrice ? `Verified ($${item.verifiedPrice.amount})` : "Quote required" },
        { v: item.websiteUrl }, { v: item.checkedAt }, { v: item.officialTitle },
      ]),
    ],
  };

  const scorecardSheet: Sheet = {
    name: "Support RFP Scorecard",
    widths: [28, 10, 14, 14, 14, 48],
    rows: [
      [{ v: "Criterion", s: 1 }, { v: "Weight", s: 1 }, { v: "Vendor A (1-5)", s: 1 }, { v: "Vendor B (1-5)", s: 1 }, { v: "Vendor C (1-5)", s: 1 }, { v: "Pilot Check", s: 1 }],
      [{ v: "Omnichannel ticket routing" }, { v: 20 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: "Test email, chat, social, and Slack intake" }],
      [{ v: "SLA rules & escalation" }, { v: 20 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: "Check business-hours SLA pauses and alerts" }],
      [{ v: "AI resolution billing cap" }, { v: 15 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: "Verify hard monthly spend cap and refund policy on bad answers" }],
      [{ v: "History export & exit rights" }, { v: 15 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: "Export tickets, attachments, macros, and KB articles" }],
      [{ v: "Integrations & SSO" }, { v: 15 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: "CRM, Shopify/Stripe, Jira, SAML SSO availability" }],
      [{ v: "2-year renewal protection" }, { v: 15 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: "Confirm annual uplift cap and seasonal seat downgrades" }],
      [{ v: "Weighted Score (max 500)", s: 4 }, { f: "SUM(B2:B7)", v: 100, s: 4 }, { f: "SUMPRODUCT(B2:B7,C2:C7)", v: 0, s: 4 }, { f: "SUMPRODUCT(B2:B7,D2:D7)", v: 0, s: 4 }, { f: "SUMPRODUCT(B2:B7,E2:E7)", v: 0, s: 4 }, { v: "Score 1=poor to 5=excellent." }],
    ],
  };

  const sourceSheet: Sheet = {
    name: "Price Sources",
    widths: [24, 30, 48, 14],
    rows: [
      [{ v: "Tool", s: 1 }, { v: "Plan", s: 1 }, { v: "Official Pricing URL", s: 1 }, { v: "Verified Date", s: 1 }],
      ...selectedPriced.map((item) => [
        { v: item.name }, { v: item.verifiedPrice!.plan }, { v: item.verifiedPrice!.sourceUrl }, { v: item.checkedAt },
      ]),
    ],
  };

  return buildXlsxBytes([inputsSheet, tcoSheet, allSheet, scorecardSheet, sourceSheet]);
}
