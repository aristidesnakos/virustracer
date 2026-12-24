import type {
  CaseLocation,
  MonitoringEntry,
  OutbreakDefinition,
  OutbreakSummary,
  SpreadStop,
} from "./types";

// Under watch: MERS-CoV cases reported worldwide in 2026.
//
// Headline figures and the chart are automatic (data/outbreaks/mers-2026/toll.json,
// scripts/lib/who-mers.mjs). The country table, map and contacts below are kept by hand
// from WHO's Disease Outbreak News: Saudi Arabia (15 October, cases to 5 October), Qatar
// DON626 (13 November), China DON638 (20 December), and the Eastern Mediterranean
// office's November 2026 update, which adds one fatal Saudi case. When the update job
// warns that WHO's total moved, change the rows and `summary.lastReviewed`.
const WHO = "https://www.who.int/emergencies/disease-outbreak-news/item";
const SA_URL = `${WHO}/middle-east-respiratory-syndrome-coronavirus---kingdom-of-saudi-arabia`;
const QA_URL = `${WHO}/2026-DON626`;
const CN_URL = `${WHO}/2026-DON638`;
const EMRO = "WHO EMRO MERS situation update, November 2026";
const EMRO_URL = "https://applications.emro.who.int/docs/WHOEMCSR891E-eng.pdf";
const SA = "WHO DON, Saudi Arabia (15 October 2026)";
const QA = "WHO DON626, Qatar (13 November 2026)";
const CN = "WHO DON638, China (20 December 2026)";

const monitoringData: MonitoringEntry[] = [
  {
    country: "Saudi Arabia",
    flag: "🇸🇦",
    iso: "SA",
    confirmed: 9,
    deaths: 2,
    status: "9 confirmed, 2 deaths",
    detail:
      "Eight cases from 1 January to 5 October 2026, one fatal, in six places: Al Jouf, Arar, Hafr Al-Batin, Riyadh (2), Tabuk and Taif (2). Two reported direct contact with camels, six no known exposure. No links between the cases were identified. A ninth case, with onset in November, died; its location has not been published in the reports used here.",
    source: `${SA}; ${EMRO}`,
    asOf: "2026-11-30",
    firstConfirmed: "2026-03-19",
  },
  {
    country: "China",
    flag: "🇨🇳",
    iso: "CN",
    confirmed: 3,
    deaths: 1,
    status: "3 confirmed, 1 death",
    detail:
      "Three cases in Urumqi, Xinjiang, all over 50 with underlying conditions; none travelled outside the city in the 14 days before symptoms or reported camel contact. 367 contacts identified, with no secondary cases among those who completed follow-up.",
    source: CN,
    asOf: "2026-12-18",
    firstConfirmed: "2026-12-10",
  },
  {
    country: "Qatar",
    flag: "🇶🇦",
    iso: "QA",
    confirmed: 2,
    deaths: 0,
    status: "2 confirmed",
    detail:
      "Two men with occupational exposure to camels at separate farms; both recovered. 99 contacts tested negative.",
    source: QA,
    asOf: "2026-10-29",
    firstConfirmed: "2026-08-05",
  },
];

const spreadStops: SpreadStop[] = [
  { name: "Al Jouf", location: "Saudi Arabia", coords: [40.2, 29.97], date: "2026-03-14", event: "First 2026 case reported from Saudi Arabia: symptoms began." },
  { name: "Qatar", location: "Qatar", coords: [51.2, 25.3], date: "2026-07-22", event: "First case in Qatar since 2022: symptoms began." },
  { name: "Urumqi", location: "Xinjiang, China", coords: [87.617, 43.825], date: "2026-11-17", event: "Earliest hospital admission among the three cases." },
];

const caseLocations: CaseLocation[] = [
  { country: "Saudi Arabia", flag: "🇸🇦", coords: [45.1, 23.9], confirmed: 9, deaths: 2, type: "case", asOf: "2026-11-30" },
  { country: "Qatar", flag: "🇶🇦", coords: [51.2, 25.3], confirmed: 2, deaths: 0, type: "case", asOf: "2026-10-29" },
  { country: "China (Urumqi)", flag: "🇨🇳", coords: [87.617, 43.825], confirmed: 3, deaths: 1, type: "case", asOf: "2026-12-18" },
];

const summary: OutbreakSummary = {
  countriesAffected: 3,
  contactsUnderFollowUp: 367,
  contactsLabel: "Contacts in China",
  contactsNote: "identified around the Urumqi cases",
  spreadStatus: "Cases in 3 countries",
  spreadNote: "Saudi Arabia, China, Qatar · no sustained human-to-human transmission",
  lastReviewed: "2026-12-24",
  source: "WHO Disease Outbreak News (Saudi Arabia, DON626, DON638) and WHO EMRO",
};

export const mers2026: OutbreakDefinition = {
  slug: "mers-2026",
  disease: "MERS",
  pathogen: "MERS-CoV",
  status: "watch",
  source: { kind: "official-report", ref: "WHO Disease Outbreak News and EMRO monthly MERS updates" },
  updateLine: "Figures from WHO, with map, country table and free data API.",
  title: "MERS in 2026",
  seoTitle: "MERS 2026: Cases by Country, Deaths & Map",
  searchLabel: "MERS 2026",
  keywords: ["mers 2026", "mers cases by country", "mers cov 2026", "mers china", "mers saudi arabia", "is mers a new virus"],
  headings: {
    figures: "MERS cases and deaths in 2026",
    map: "Where MERS was reported in 2026",
    table: "MERS cases by country in 2026",
  },
  answerTemplate: "As of {date}, WHO had counted {cases} of MERS and {deaths} in 2026.",
  subtitle: "2026 worldwide · MERS-CoV · Under watch · Unofficial dashboard",
  description:
    "Unofficial record of Middle East respiratory syndrome (MERS) cases reported in 2026. " +
    "MERS-CoV is a coronavirus first identified in 2012, not a new virus and not the virus that causes COVID-19; dromedary camels are its main animal reservoir. " +
    "The 2026 figures are WHO’s all-time total less the total at the end of 2025 (2,635 cases, 964 deaths).",
  links: [
    { label: "WHO: China", href: CN_URL },
    { label: "WHO: Qatar", href: QA_URL },
    { label: "WHO: Saudi Arabia", href: SA_URL },
    { label: "WHO: monthly update", href: EMRO_URL },
    { label: "WHO: 2025 global update", href: `${WHO}/2025-DON591` },
  ],
  shortName: "MERS in 2026",
  places: "Saudi Arabia, China, Qatar",
  countries: ["Saudi Arabia", "China", "Qatar"],
  dataset: {
    name: "MERS cases and deaths reported to WHO in 2026",
    description: "Cumulative 2026 confirmed MERS-CoV cases and deaths, derived from the global totals in WHO publications.",
    isBasedOn: EMRO_URL,
  },
  credit: "figures from WHO reports",
  map: { stopsLabel: "First 2026 case in each country" },
  metrics: {
    serialInterval: null,
    rtNote: "Rt is not reported: these are mostly unlinked, sporadic cases, so their count says nothing reliable about transmission.",
    caseToDeathDays: null,
  },
  // The series is the automatic one only: hand-dated rows would not match WHO's dates.
  casesTimeline: [],
  monitoringData,
  spreadStops,
  caseLocations,
  summary,
};
