import raw from "../data/catalog.json";

export interface PriceTier {
  maxTickets?: number;
  maxAgents?: number;
  monthly: number;
}

export interface VerifiedPrice {
  plan: string;
  annualBilling: boolean;
  sourceUrl: string;
  kind:
    | "per-seat"
    | "ticket-tier"
    | "workspace-tier"
    | "flat-monthly"
    | "free-oss";
  amount: number;
  aiPerRes?: number;
  aiCopilotPerAgent?: number;
  tiers: PriceTier[];
  unitNote?: string;
}

export interface Product {
  slug: string;
  name: string;
  category: string;
  websiteUrl: string;
  sourceUrl: string;
  officialTitle: string;
  checkedAt: string;
  pricingUrl?: string;
  repoUrl?: string;
  openSource?: boolean;
  verifiedPrice?: VerifiedPrice;
}

export const items = raw as Product[];
export const pricedItems = items.filter((item) => Boolean(item.verifiedPrice));
export const categories = Array.from(new Set(items.map((item) => item.category)));

const MISSING_LOGOS = new Set(["vision-helpdesk"]);

export function getMedia(slug: string) {
  return {
    logo: MISSING_LOGOS.has(slug) ? null : `/media/items/logos/${slug}.png`,
    preview: `/media/items/previews/${slug}.jpg`,
  };
}

export function findProducts(
  query: string,
  category: string,
  onlyPriced = false,
  onlyOss = false,
) {
  const term = query.trim().toLowerCase();
  return items.filter((item) => {
    if (category && item.category !== category) return false;
    if (onlyPriced && !item.verifiedPrice) return false;
    if (onlyOss && !item.openSource) return false;
    if (!term) return true;
    return `${item.name} ${item.category} ${item.officialTitle} ${item.verifiedPrice?.plan ?? ""}`
      .toLowerCase()
      .includes(term);
  });
}

export interface CostBreakdown {
  baseAnnualUsd: number | null;
  aiAnnualUsd: number;
  totalAnnualUsd: number | null;
  monthlyTotalUsd: number | null;
  planLabel: string;
  note: string;
}

export function estimateSupportCost(
  item: Product,
  agents: number,
  monthlyTickets: number,
  aiResolutions: number,
  billingCycle: "annual" | "monthly" = "annual",
): CostBreakdown {
  const safeAgents = Math.max(1, Math.min(500, Math.round(agents) || 1));
  const safeTickets = Math.max(1, Math.min(100000, Math.round(monthlyTickets) || 1));
  const safeAi = Math.max(0, Math.min(50000, Math.round(aiResolutions) || 0));
  const rate = item.verifiedPrice;

  if (!rate) {
    return {
      baseAnnualUsd: null,
      aiAnnualUsd: 0,
      totalAnnualUsd: null,
      monthlyTotalUsd: null,
      planLabel: "Quote required",
      note: "Vendor pricing is not publicly listed or verified yet.",
    };
  }

  const cycleMult = billingCycle === "monthly" && rate.annualBilling ? 1.18 : 1;
  const aiAnnual = rate.aiPerRes
    ? Math.round(safeAi * rate.aiPerRes * 12)
    : rate.aiCopilotPerAgent && safeAi > 0
      ? Math.round(safeAgents * rate.aiCopilotPerAgent * 12)
      : 0;

  if (rate.kind === "free-oss") {
    return {
      baseAnnualUsd: 0,
      aiAnnualUsd: 0,
      totalAnnualUsd: 0,
      monthlyTotalUsd: 0,
      planLabel: rate.plan,
      note: "Open-source software license ($0). Hosting and ops excluded.",
    };
  }

  if (rate.kind === "ticket-tier") {
    const tier = rate.tiers.find((t) => safeTickets <= (t.maxTickets ?? 0));
    if (!tier) {
      return {
        baseAnnualUsd: null,
        aiAnnualUsd: aiAnnual,
        totalAnnualUsd: null,
        monthlyTotalUsd: null,
        planLabel: rate.plan,
        note: `Exceeds highest published tier (${rate.tiers.at(-1)?.maxTickets ?? 5000} tickets/mo). Request quote.`,
      };
    }
    const baseAnnual = Math.round(tier.monthly * 12);
    const total = baseAnnual + aiAnnual;
    return {
      baseAnnualUsd: baseAnnual,
      aiAnnualUsd: aiAnnual,
      totalAnnualUsd: total,
      monthlyTotalUsd: Math.round((total / 12) * 100) / 100,
      planLabel: `Up to ${tier.maxTickets} tickets/mo (unlimited agents)`,
      note: "Unlimited agents; billed strictly by monthly ticket tier.",
    };
  }

  if (rate.kind === "workspace-tier") {
    const tier = rate.tiers.find((t) => safeAgents <= (t.maxAgents ?? 0));
    if (!tier) {
      return {
        baseAnnualUsd: null,
        aiAnnualUsd: aiAnnual,
        totalAnnualUsd: null,
        monthlyTotalUsd: null,
        planLabel: rate.plan,
        note: `Exceeds ${rate.tiers.at(-1)?.maxAgents ?? 25} seats. Request custom workspace quote.`,
      };
    }
    const baseAnnual = Math.round(tier.monthly * 12);
    const total = baseAnnual + aiAnnual;
    return {
      baseAnnualUsd: baseAnnual,
      aiAnnualUsd: aiAnnual,
      totalAnnualUsd: total,
      monthlyTotalUsd: Math.round((total / 12) * 100) / 100,
      planLabel: `Up to ${tier.maxAgents} agents flat workspace`,
      note: "Flat workspace rate including seats up to tier cap.",
    };
  }

  if (rate.kind === "per-seat") {
    const baseAnnual = Math.round(rate.amount * safeAgents * cycleMult * 12);
    const total = baseAnnual + aiAnnual;
    const aiNote = rate.aiPerRes
      ? ` + $${rate.aiPerRes}/AI resolution`
      : rate.aiCopilotPerAgent && safeAi > 0
        ? ` + $${rate.aiCopilotPerAgent}/agent Copilot`
        : "";
    return {
      baseAnnualUsd: baseAnnual,
      aiAnnualUsd: aiAnnual,
      totalAnnualUsd: total,
      monthlyTotalUsd: Math.round((total / 12) * 100) / 100,
      planLabel: rate.plan,
      note: `${safeAgents} agents${aiNote}.`,
    };
  }

  const baseAnnual = Math.round(rate.amount * cycleMult * 12);
  const total = baseAnnual + aiAnnual;
  return {
    baseAnnualUsd: baseAnnual,
    aiAnnualUsd: aiAnnual,
    totalAnnualUsd: total,
    monthlyTotalUsd: Math.round((total / 12) * 100) / 100,
    planLabel: rate.plan,
    note: rate.unitNote ?? "Flat monthly workspace fee.",
  };
}

export function toggleProduct(selected: string[], slug: string) {
  if (selected.includes(slug)) {
    return selected.filter((value) => value !== slug);
  }
  return selected.length < 3 && items.some((item) => item.slug === slug)
    ? [...selected, slug]
    : selected;
}

export function relatedItems(item: Product, limit = 6) {
  return items
    .filter((row) => row.slug !== item.slug && row.category === item.category)
    .sort((a, b) => Number(Boolean(b.verifiedPrice)) - Number(Boolean(a.verifiedPrice)))
    .slice(0, limit);
}

export function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value > 0 && value < 20 && !Number.isInteger(value) ? 2 : 0,
  }).format(value);
}

export function billingUnitKey(rate: VerifiedPrice): string {
  switch (rate.kind) {
    case "per-seat":
      return "agentMonth";
    case "ticket-tier":
      return "ticketTierMonth";
    case "workspace-tier":
      return "workspaceMonth";
    case "free-oss":
      return "freeOss";
    default:
      return "flatMonth";
  }
}
