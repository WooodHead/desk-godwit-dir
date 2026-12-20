import type { SiteLocale } from "./i18n-prefix-seo";
import en from "./i18n/en";
import zh from "./i18n/zh";

type Words = readonly string[];
const dictionaries: Partial<Record<SiteLocale, Words>> = { en, zh };
const modules = import.meta.glob<{ default: Words }>("./i18n/locales/*.ts");

export async function loadLabels(locale: SiteLocale) {
  let words = dictionaries[locale];
  if (!words) {
    const get = modules[`./i18n/locales/${locale}.ts`];
    words = get ? (await get()).default : en;
    dictionaries[locale] = words;
  }
  return { locale, words };
}

export function registerLabels(data: { locale: SiteLocale; words: Words }) {
  dictionaries[data.locale] = data.words;
}

export function labels(locale: SiteLocale) {
  const l = dictionaries[locale] ?? en;
  const at = (i: number) => l[i] ?? en[i];
  return {
    title: at(0),
    intro: at(1),
    search: at(2),
    all: at(3),
    shortlist: at(4),
    compare: at(5),
    agents: at(6),
    annual: at(7),
    quote: at(8),
    visit: at(9),
    unreviewed: at(10),
    remove: at(11),
    clear: at(12),
    empty: at(13),
    back: at(14),
    missing: at(15),
    checked: at(16),
    details: at(17),
    category: at(18),
    plan: at(19),
    priceSource: at(20),
    comparison: at(21),
    choose: at(22),
    note: at(23),
    source: at(24),
    local: at(25),
    agentMonth: at(35),
    ticketTierMonth: at(36),
    workspaceMonth: at(37),
    freeOss: at(38),
    flatMonth: at(39),
    tickets: at(40),
    aiRes: at(41),
    billingCycle: at(42),
    cycleAnnual: at(43),
    cycleMonthly: at(44),
    verifiedOnly: at(45),
    ossOnly: at(46),
    guides: at(47),
    budgets: at(48),
    pricing: at(49),
    submit: at(50),
    account: at(51),
    privacy: at(52),
    terms: at(53),
    refund: at(54),
    mediaCredits: at(55),
    baseAnnual: at(56),
    aiAddon: at(57),
    downloadSample: at(58),
    fullWorkbook: at(59),
    buyWorkbook: at(60),
    freeDownload: at(61),
    oneTime: at(62),
    wbFeat1: at(63),
    wbFeat2: at(64),
    wbFeat3: at(65),
    wbFeat4: at(66),
    wbFeat5: at(67),
    freeSampleTitle: at(68),
    vendorPriorityTitle: at(69),
    vendorFeat1: at(70),
    vendorFeat2: at(71),
    vendorFeat3: at(72),
    submitOrClaim: at(73),
    googleSignIn: at(74),
    signOut: at(75),
    savedBudgets: at(76),
    saveCurrentBudget: at(77),
    presetName: at(78),
    noSavedBudgets: at(79),
    yourSubmissions: at(80),
    noSubmissions: at(81),
    discoveredHeading: at(82),
    autoIndexed: at(83),
    unclaimed: at(84),
    claimListing: at(85),
    relatedTools: at(86),
    toolName: at(87),
    officialWebsite: at(88),
    shortDescription: at(89),
    listingTier: at(90),
    tierStandard: at(91),
    tierBadge: at(92),
    tierFeatured: at(93),
    sendSubmission: at(94),
    submissionSaved: at(95),
    sendFeedback: at(96),
    yourMessage: at(97),
    optionalEmail: at(98),
    feedbackSent: at(99),
    headToHead: at(100),
    cliffScenarios: at(101),
    procurementGuides: at(102),
    readGuide: at(103),
    keyTables: at(104),
    faqs: at(105),
    officialSources: at(106),
    before: at(107),
    after: at(108),
    annualDelta: at(109),
    disclaimerTitle: at(110),
    disclaimerBody: at(111),
  };
}

const categoryKeys = [
  "Helpdesk & ticketing",
  "Live chat & AI",
  "Shared inbox",
  "Omnichannel",
  "Ecommerce support",
  "ITSM & service desk",
  "Self-service & KB",
  "B2B developer support",
  "Open source",
];

export function categoryLabel(category: string, locale: SiteLocale) {
  const i = categoryKeys.indexOf(category);
  const l = dictionaries[locale] ?? en;
  return i < 0 ? category : (l[26 + i] ?? en[26 + i]);
}
