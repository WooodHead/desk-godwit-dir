import { items } from "../lib/catalog";

export interface ComparisonPair {
  slug: string;
  a: string;
  b: string;
  focusEn: string;
  focusZh: string;
}

const rawPairs: Array<[string, string, string, string]> = [
  ["intercom", "helpscout", "Fin AI $0.99/outcome vs Envoy AI $0.75/resolution", "按 AI 解决结果 0.99 美元与 0.75 美元对比"],
  ["gorgias", "freshdesk", "Ticket-volume tiers vs per-agent Growth seats", "按月工单量档位与按坐席年付对比"],
  ["gorgias", "intercom", "Ecommerce ticket caps vs seat + AI outcome fees", "电商工单封顶档位与坐席加 AI 费用对比"],
  ["crisp", "intercom", "Flat workspace tiers vs per-seat + AI add-on", "工作区一口价与按坐席加 AI 计费对比"],
  ["crisp", "helpscout", "Up to 10 agents at $95/mo vs $25/user/mo", "10 人内固定 95 美元与按人头 25 美元对比"],
  ["front", "missive", "Team inbox $25/seat + AI vs $14/user collaborative mail", "团队共享收件箱与轻量协作邮箱对比"],
  ["front", "helpscout", "$0.39/AI conversation vs $0.75/AI resolution", "每轮 AI 对话 0.39 美元与每次解决 0.75 美元对比"],
  ["freshdesk", "chatwoot", "Managed Freshdesk seats vs Chatwoot cloud/OSS", "托管坐席收费与开源自托管选项对比"],
  ["freshdesk", "liveagent", "$19/agent Growth vs $15/agent Small annual", "19 美元与 15 美元入门坐席价对比"],
  ["reamaze", "gorgias", "Per-user + $0.85 AI overage vs ticket blocks", "按用户加 AI 超额费与按工单封顶对比"],
  ["groovehq", "helpscout", "Flat $99/mo starter vs $25/user/mo scaling", "99 美元固定月费与逐人叠加对比"],
  ["tidio", "crisp", "$33/mo chat starter vs flat workspace tiers", "33 美元聊天入门与工作区打包档位对比"],
  ["plain", "front", "Developer support $45/user vs shared inbox $25/seat", "面向研发团队的支持平台与通用共享收件箱对比"],
  ["supportbee", "dragapp", "$17/seat shared inbox vs $12/user Gmail workspace", "独立共享收件箱与 Gmail 协作扩展对比"],
  ["happyfox", "mojo-helpdesk", "$24/agent annual vs $14/agent Team plan", "24 美元年付与 14 美元团队版对比"],
  ["helpspace", "supportbee", "$12/user Starter vs $17/seat Startup", "两款平价共享收件箱入门费用对比"],
  ["livechat", "olark", "$19/user annual vs $29/agent flat chat", "按年 19 美元与无 AI 29 美元聊天对比"],
  ["smartsupp", "jivochat", "$17/mo flat chat vs $28/agent pro", "17 美元固定月费与 28 美元按坐席对比"],
  ["chatwoot", "freescout", "Hosted $19/agent cloud vs $0 PHP self-hosted", "托管云端版与零授权费自部署开源对比"],
  ["osticket", "glpi", "Lightweight open-source tickets vs full ITSM", "轻量开源工单与全能 IT 服务台对比"],
  ["otobo", "znuny", "OTRS-family open-source helpdesk forks compared", "两款开源企业工单系统对比"],
  ["frappe-helpdesk", "peppermint", "Modern Python/Frappe vs lightweight Docker helpdesk", "现代开源工单与极简容器部署对比"],
  ["canny", "nolt", "$79/mo feedback suite vs $29/mo Essential board", "79 美元产品反馈套件与 29 美元看板对比"],
  ["sleekplan", "canny", "$13/mo indie feedback vs $79/mo Starter", "13 美元轻量反馈工具与 79 美元专业版对比"],
  ["intercom", "chatwoot", "Commercial seat + AI tax vs open-source control", "商业席位加 AI 费用与开源自托管对比"],
  ["gorgias", "reamaze", "Unlimited agents ticket blocks vs per-user seats", "不限坐席按工单档位与按人头收费对比"],
  ["missive", "dragapp", "$14/user multi-channel vs $12/user Gmail board", "多渠道团队收件箱与 Gmail 看板对比"],
  ["freshdesk", "happyfox", "Growth + optional Copilot vs Basic annual", "Freshdesk 增购 Copilot 与 HappyFox 对比"],
  ["crisp", "livechat", "Flat 10-seat $95/mo vs 10 × $19/mo seats", "10 人团队固定 95 美元与按人头 190 美元对比"],
  ["helpscout", "groovehq", "Seat-based scaling vs flat starter bundle", "按人头扩容与固定月费套装对比"],
];

const validSlugs = new Set(items.map((x) => x.slug));
export const comparisonPairs: ComparisonPair[] = rawPairs
  .filter(([a, b]) => validSlugs.has(a) && validSlugs.has(b))
  .map(([a, b, focusEn, focusZh]) => ({
    slug: `${a}-vs-${b}`,
    a,
    b,
    focusEn,
    focusZh,
  }));

export interface SupportScenario {
  slug: string;
  toolSlug: string;
  agentsBefore: number;
  agentsAfter: number;
  ticketsBefore: number;
  ticketsAfter: number;
  aiBefore: number;
  aiAfter: number;
  titleEn: string;
  titleZh: string;
  takeawayEn: string;
  takeawayZh: string;
}

export const budgetScenarios: SupportScenario[] = [
  {
    slug: "gorgias-300-to-301-tickets",
    toolSlug: "gorgias",
    agentsBefore: 8, agentsAfter: 8, ticketsBefore: 300, ticketsAfter: 301, aiBefore: 0, aiAfter: 0,
    titleEn: "Gorgias: crossing 300 monthly tickets triggers a $5,520/yr jump",
    titleZh: "Gorgias：月工单超过 300 单触发年费猛增 5,520 美元",
    takeawayEn: "One extra ticket above 300 moves the flat plan from $90/mo ($1,080/yr) to $550/mo ($6,600/yr).",
    takeawayZh: "月工单从 300 单增至 301 单，月费从 90 美元跳至 550 美元，年增 5,520 美元。",
  },
  {
    slug: "gorgias-2000-to-2001-tickets",
    toolSlug: "gorgias",
    agentsBefore: 12, agentsAfter: 12, ticketsBefore: 2000, ticketsAfter: 2001, aiBefore: 0, aiAfter: 0,
    titleEn: "Gorgias: crossing 2,000 tickets jumps to $1,430/mo",
    titleZh: "Gorgias：突破 2,000 单跃升至每月 1,430 美元",
    takeawayEn: "Peak-season spikes past 2,000 monthly tickets step annual cost from $6,600 to $17,160.",
    takeawayZh: "旺季工单超过 2,000 单后，年费将从 6,600 美元跃升至 17,160 美元。",
  },
  {
    slug: "intercom-fin-0-to-500-ai",
    toolSlug: "intercom",
    agentsBefore: 5, agentsAfter: 5, ticketsBefore: 1000, ticketsAfter: 1000, aiBefore: 0, aiAfter: 500,
    titleEn: "Intercom Fin AI: adding 500 monthly AI outcomes adds $5,940/yr",
    titleZh: "Intercom Fin AI：每月 500 次自动解决增加 5,940 美元年费",
    takeawayEn: "At $0.99 per AI outcome, AI automation quickly exceeds the $1,740/yr base seat bill for 5 agents.",
    takeawayZh: "按每次 0.99 美元计费，AI 费用很快超过 5 个坐席本身 1,740 美元的年费。",
  },
  {
    slug: "intercom-fin-500-to-1500-ai",
    toolSlug: "intercom",
    agentsBefore: 10, agentsAfter: 10, ticketsBefore: 3000, ticketsAfter: 3000, aiBefore: 500, aiAfter: 1500,
    titleEn: "Intercom Fin AI: scaling from 500 to 1,500 AI outcomes/mo",
    titleZh: "Intercom Fin AI：AI 解决量从 500 增至 1,500 次/月",
    takeawayEn: "Annual spend climbs from $9,420 to $21,300 (+$11,880/yr) solely from AI resolution volume.",
    takeawayZh: "仅 AI 自动解决量一项，就会让全年总支出从 9,420 美元涨至 21,300 美元。",
  },
  {
    slug: "helpscout-envoy-0-to-400-ai",
    toolSlug: "helpscout",
    agentsBefore: 6, agentsAfter: 6, ticketsBefore: 800, ticketsAfter: 800, aiBefore: 0, aiAfter: 400,
    titleEn: "Help Scout Envoy AI: adding 400 monthly resolutions (+$3,600/yr)",
    titleZh: "Help Scout Envoy AI：每月 400 次解决年增 3,600 美元",
    takeawayEn: "At $0.75/resolution, 400 automated resolutions double the $1,800/yr Standard base cost for 6 users.",
    takeawayZh: "按 0.75 美元/次计算，AI 解决费是 6 人标准版年费的两倍。",
  },
  {
    slug: "crisp-4-to-5-seats",
    toolSlug: "crisp",
    agentsBefore: 4, agentsAfter: 5, ticketsBefore: 600, ticketsAfter: 600, aiBefore: 0, aiAfter: 0,
    titleEn: "Crisp: adding agent #5 shifts Mini ($45) to Essentials ($95)",
    titleZh: "Crisp：第 5 个坐席让套餐从 45 美元跳至 95 美元/月",
    takeawayEn: "Seat #5 raises annual workspace spend from $540 to $1,140—still under half of per-seat competitors.",
    takeawayZh: "第 5 人将年费从 540 美元升至 1,140 美元，仍低于多数按坐席计费竞品。",
  },
  {
    slug: "crisp-10-to-11-seats",
    toolSlug: "crisp",
    agentsBefore: 10, agentsAfter: 11, ticketsBefore: 1500, ticketsAfter: 1500, aiBefore: 0, aiAfter: 0,
    titleEn: "Crisp: growing from 10 to 11 agents enters Plus ($295/mo)",
    titleZh: "Crisp：团队从 10 人增至 11 人进入 Plus 档（295 美元/月）",
    takeawayEn: "Adding one seat jumps annual cost from $1,140 to $3,540 (+$2,400/yr).",
    takeawayZh: "新增 1 个坐席会让年费从 1,140 美元升至 3,540 美元。",
  },
  {
    slug: "freshdesk-copilot-10-agents",
    toolSlug: "freshdesk",
    agentsBefore: 10, agentsAfter: 10, ticketsBefore: 1000, ticketsAfter: 1000, aiBefore: 0, aiAfter: 200,
    titleEn: "Freshdesk: enabling Freddy AI Copilot for 10 agents",
    titleZh: "Freshdesk：为 10 名坐席开通 AI 助手年费测算",
    takeawayEn: "Adding $29/agent Copilot lifts 10-seat spend from $2,280/yr to $5,760/yr (+$3,480/yr).",
    takeawayZh: "加购每人每月 29 美元的助手功能后，10 人年费从 2,280 美元增至 5,760 美元。",
  },
  {
    slug: "front-ai-agent-600-convs",
    toolSlug: "front",
    agentsBefore: 6, agentsAfter: 6, ticketsBefore: 1200, ticketsAfter: 1200, aiBefore: 0, aiAfter: 600,
    titleEn: "Front: 600 AI conversations/mo at $0.39 each",
    titleZh: "Front：每月 600 轮 AI 对话年增 2,808 美元",
    takeawayEn: "Annual total moves from $1,800 base seats to $4,608 when AI Agent handles 600 conversations monthly.",
    takeawayZh: "基础席位年费 1,800 美元，叠加 AI 对话后全年达到 4,608 美元。",
  },
  {
    slug: "reamaze-ai-overage-500",
    toolSlug: "reamaze",
    agentsBefore: 4, agentsAfter: 4, ticketsBefore: 900, ticketsAfter: 900, aiBefore: 0, aiAfter: 500,
    titleEn: "Re:amaze: 500 extra AI resolutions/mo at $0.85",
    titleZh: "Re:amaze：每月 500 次超额 AI 解决费测算",
    takeawayEn: "Extra resolutions add $5,100/yr on top of $1,248/yr in base seat fees.",
    takeawayZh: "在 1,248 美元基础席位费之外，超额 AI 解决年增 5,100 美元。",
  },
  {
    slug: "liveagent-5-to-15-agents",
    toolSlug: "liveagent",
    agentsBefore: 5, agentsAfter: 15, ticketsBefore: 1000, ticketsAfter: 2500, aiBefore: 0, aiAfter: 0,
    titleEn: "LiveAgent Small: scaling from 5 to 15 agents",
    titleZh: "LiveAgent 入门版：5 人扩招至 15 人",
    takeawayEn: "Annual cost scales linearly from $900 to $2,700 at $15/agent/mo.",
    takeawayZh: "按每人每月 15 美元线性计算，年费由 900 美元升至 2,700 美元。",
  },
  {
    slug: "dragapp-5-to-20-agents",
    toolSlug: "dragapp",
    agentsBefore: 5, agentsAfter: 20, ticketsBefore: 800, ticketsAfter: 2000, aiBefore: 0, aiAfter: 0,
    titleEn: "Drag Starter: 5 to 20 Gmail shared-inbox users",
    titleZh: "Drag 入门版：共享收件箱从 5 人增至 20 人",
    takeawayEn: "20 users still cost $2,880/yr on Starter—less than half of high-tier helpdesk suites.",
    takeawayZh: "20 人全年仅 2,880 美元，显著低于高阶客服套装。",
  },
  {
    slug: "missive-4-to-12-agents",
    toolSlug: "missive",
    agentsBefore: 4, agentsAfter: 12, ticketsBefore: 500, ticketsAfter: 1500, aiBefore: 0, aiAfter: 0,
    titleEn: "Missive Starter: scaling collaborative inbox from 4 to 12 seats",
    titleZh: "Missive 入门版：协作邮箱从 4 人增至 12 人",
    takeawayEn: "At $14/user/mo annual, spend moves from $672 to $2,016/yr.",
    takeawayZh: "按年付 14 美元/人计算，年费从 672 美元升至 2,016 美元。",
  },
  {
    slug: "plain-5-to-12-agents",
    toolSlug: "plain",
    agentsBefore: 5, agentsAfter: 12, ticketsBefore: 400, ticketsAfter: 1200, aiBefore: 0, aiAfter: 0,
    titleEn: "Plain Foundation: B2B support team growing from 5 to 12 seats",
    titleZh: "Plain 基础版：B2B 客服团队从 5 人扩至 12 人",
    takeawayEn: "At $45/user/mo annual, budget climbs from $2,700 to $6,480/yr.",
    takeawayZh: "按年付 45 美元/人计算，年费由 2,700 美元升至 6,480 美元。",
  },
  {
    slug: "chatwoot-cloud-10-agents-vs-oss",
    toolSlug: "chatwoot",
    agentsBefore: 5, agentsAfter: 15, ticketsBefore: 1000, ticketsAfter: 3000, aiBefore: 0, aiAfter: 0,
    titleEn: "Chatwoot Startups Cloud: 5 to 15 agents (before self-host option)",
    titleZh: "Chatwoot 云端版：5 人扩招至 15 人成本",
    takeawayEn: "Cloud seats rise from $1,140 to $3,420/yr; teams with DevOps capacity can self-host the $0 license.",
    takeawayZh: "托管年费由 1,140 美元升至 3,420 美元，有运维能力团队可评估零授权费自托管。",
  },
  {
    slug: "happyfox-5-to-15-agents",
    toolSlug: "happyfox",
    agentsBefore: 5, agentsAfter: 15, ticketsBefore: 800, ticketsAfter: 2500, aiBefore: 0, aiAfter: 0,
    titleEn: "HappyFox Basic: scaling from 5 to 15 agents",
    titleZh: "HappyFox 基础版：5 人至 15 人预算",
    takeawayEn: "At $24/agent/mo annual, 15 seats reach $4,320/yr before enterprise routing add-ons.",
    takeawayZh: "不含高阶增购时，15 人按年计费达 4,320 美元。",
  },
  {
    slug: "mojo-helpdesk-10-to-25-agents",
    toolSlug: "mojo-helpdesk",
    agentsBefore: 10, agentsAfter: 25, ticketsBefore: 1000, ticketsAfter: 2500, aiBefore: 0, aiAfter: 0,
    titleEn: "Mojo Helpdesk Team: growing to the 25-agent cap",
    titleZh: "Mojo Helpdesk：扩至 25 人团队上限",
    takeawayEn: "Annual spend scales from $1,680 to $4,200 at $14/agent/mo.",
    takeawayZh: "按每月 14 美元/坐席计算，年费从 1,680 美元升至 4,200 美元。",
  },
  {
    slug: "supportbee-5-to-15-agents",
    toolSlug: "supportbee",
    agentsBefore: 5, agentsAfter: 15, ticketsBefore: 600, ticketsAfter: 1800, aiBefore: 0, aiAfter: 0,
    titleEn: "SupportBee Startup: 5 to 15 seats",
    titleZh: "SupportBee 入门版：5 人扩至 15 人",
    takeawayEn: "At $17/seat/mo annual, spend moves from $1,020 to $3,060/yr.",
    takeawayZh: "按年付 17 美元/席位计算，年费由 1,020 美元增至 3,060 美元。",
  },
  {
    slug: "helpspace-5-to-15-agents",
    toolSlug: "helpspace",
    agentsBefore: 5, agentsAfter: 15, ticketsBefore: 600, ticketsAfter: 1800, aiBefore: 0, aiAfter: 0,
    titleEn: "HelpSpace Starter: 5 to 15 seats",
    titleZh: "HelpSpace 入门版：5 人扩至 15 人",
    takeawayEn: "At $12/user/mo annual, 15 agents land at $2,160/yr.",
    takeawayZh: "15 名坐席全年预算约 2,160 美元。",
  },
  {
    slug: "livechat-5-to-15-agents",
    toolSlug: "livechat",
    agentsBefore: 5, agentsAfter: 15, ticketsBefore: 1000, ticketsAfter: 3000, aiBefore: 0, aiAfter: 0,
    titleEn: "LiveChat Starter: 5 to 15 agents",
    titleZh: "LiveChat 入门版：5 人扩至 15 人",
    takeawayEn: "Annual cost rises from $1,140 to $3,420 at $19/user/mo annual.",
    takeawayZh: "按年付 19 美元/用户计算，年费从 1,140 美元升至 3,420 美元。",
  },
  {
    slug: "olark-4-to-10-agents",
    toolSlug: "olark",
    agentsBefore: 4, agentsAfter: 10, ticketsBefore: 500, ticketsAfter: 1500, aiBefore: 0, aiAfter: 0,
    titleEn: "Olark Live Chat: 4 to 10 agents (no AI tax)",
    titleZh: "Olark 纯聊天方案：4 人至 10 人预算",
    takeawayEn: "At $29/agent/mo flat without resolution fees, 10 agents total $3,480/yr.",
    takeawayZh: "无 AI 附加费，10 人固定年费 3,480 美元。",
  },
  {
    slug: "jivochat-5-to-12-agents",
    toolSlug: "jivochat",
    agentsBefore: 5, agentsAfter: 12, ticketsBefore: 800, ticketsAfter: 2000, aiBefore: 0, aiAfter: 0,
    titleEn: "JivoChat Professional: 5 to 12 agents",
    titleZh: "JivoChat 专业版：5 人至 12 人预算",
    takeawayEn: "Annual cost climbs from $1,680 to $4,032 at $28/agent/mo annual.",
    takeawayZh: "按年付 28 美元/坐席，年费从 1,680 美元升至 4,032 美元。",
  },
  {
    slug: "groovehq-flat-starter-baseline",
    toolSlug: "groovehq",
    agentsBefore: 5, agentsAfter: 10, ticketsBefore: 800, ticketsAfter: 1500, aiBefore: 0, aiAfter: 0,
    titleEn: "Groove Starter: predictable $99/mo baseline",
    titleZh: "Groove 入门版：每月 99 美元固定起点",
    takeawayEn: "Base workspace starter costs $1,188/yr; verify seat caps and AI credits before upgrading.",
    takeawayZh: "入门年费 1,188 美元，升级前须核查人数上限与 AI 额度。",
  },
  {
    slug: "canny-vs-nolt-feedback-baseline",
    toolSlug: "canny",
    agentsBefore: 5, agentsAfter: 15, ticketsBefore: 300, ticketsAfter: 600, aiBefore: 0, aiAfter: 0,
    titleEn: "Canny Starter: flat $948/yr regardless of internal seats",
    titleZh: "Canny 入门版：全年固定 948 美元",
    takeawayEn: "Flat $79/mo annual works when many product managers share feedback triage.",
    takeawayZh: "适合产品与客服多人共同分拣需求的固定月费方案。",
  },
];

export interface GuideMeta {
  slug: string;
  titleEn: string;
  titleZh: string;
  summaryEn: string;
  summaryZh: string;
  readMinutes: number;
  updatedAt: string;
}

export const guideMetas: GuideMeta[] = [
  {
    slug: "helpdesk-pricing-models-2026",
    titleEn: "2026 Helpdesk & Ticketing Software Pricing Guide",
    titleZh: "2026 客服工单与在线支持软件定价指南",
    summaryEn: "Verified per-agent, ticket-volume, flat workspace, and open-source pricing across 20+ customer support platforms.",
    summaryZh: "横向对比 20 余款客服平台的坐席价、工单档位、工作区一口价与开源方案。",
    readMinutes: 9,
    updatedAt: "2026-12-20",
  },
  {
    slug: "ai-resolution-pricing-traps",
    titleEn: "AI Resolution Fees: Budgeting $0.39–$0.99 Per Automated Ticket",
    titleZh: "AI 自动解决费测算：每次 0.39 至 0.99 美元如何影响总预算",
    summaryEn: "Exact math comparing Intercom Fin, Help Scout Envoy, Front AI Agent, Re:amaze, and Freshdesk Copilot add-ons.",
    summaryZh: "实算 Intercom、Help Scout、Front、Re:amaze 与 Freshdesk 的 AI 附加费。",
    readMinutes: 8,
    updatedAt: "2026-12-20",
  },
  {
    slug: "ecommerce-ticket-volume-vs-per-seat",
    titleEn: "Ticket-Volume Tiers vs Per-Seat Helpdesks for Ecommerce Teams",
    titleZh: "电商客服选型：按工单量封顶与按坐席计费谁更划算",
    summaryEn: "Why Gorgias beats per-seat tools below 300 tickets/mo—and when peak-season spikes flip the math.",
    summaryZh: "拆解 Gorgias 300 单与 2,000 单门槛，看清旺季工单暴增时的成本变化。",
    readMinutes: 11,
    updatedAt: "2026-12-20",
  },
  {
    slug: "helpdesk-rfp-migration-checklist",
    titleEn: "Helpdesk Software RFP & Migration Evaluation Checklist",
    titleZh: "客服系统选型招标与迁移评分清单",
    summaryEn: "30-day pilot scorecard covering SLA rules, omnichannel intake, data export rights, and renewal caps.",
    summaryZh: "覆盖响应时限规则、多渠道接入、历史工单导出与续费上限的 30 天试用评分表。",
    readMinutes: 12,
    updatedAt: "2026-12-20",
  },
];

export const publicPaths: string[] = [
  "/",
  "/compare",
  "/budget",
  "/guides",
  "/pricing",
  "/export",
  "/submit",
  "/privacy",
  "/terms",
  "/refund",
  "/media-credits",
  ...items.map((item) => `/tools/${item.slug}`),
  ...comparisonPairs.map((pair) => `/compare/${pair.slug}`),
  ...budgetScenarios.map((scenario) => `/budget/${scenario.slug}`),
  ...guideMetas.map((guide) => `/guides/${guide.slug}`),
];
