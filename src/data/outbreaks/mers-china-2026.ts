import type {
  CaseDataPoint,
  CaseLocation,
  MonitoringEntry,
  OutbreakDefinition,
  OutbreakSummary,
  SpreadStop,
} from "./types";

// Under watch: the MERS-CoV cases reported from Urumqi, China in December 2026.
// Curated by hand from WHO DON638 (20 December 2026), read on 24 December 2026.
// There is no toll.json; only the news feed is automatic. When WHO or China report
// more, add a row here by hand and move `summary.lastReviewed`.
const DON = "WHO DON638 (20 December 2026)";
const DON_URL = "https://www.who.int/emergencies/disease-outbreak-news/item/2026-DON638";

// Rows are dated by China CDC's confirmation of each case, not by illness or death:
// the death on 2 December is counted once that case was confirmed on 12 December.
const casesTimeline: CaseDataPoint[] = [
  {
    date: "2026-12-10",
    label: "Dec 10",
    confirmed: 1,
    deaths: 0,
    note: "China CDC confirms case 1 (man, 50–59; recovered). Admitted 21 November.",
    source: DON,
  },
  {
    date: "2026-12-12",
    label: "Dec 12",
    confirmed: 2,
    deaths: 1,
    note: "China CDC confirms MERS-CoV RNA in case 3 (woman, over 70), who died on 2 December.",
    source: DON,
  },
  {
    date: "2026-12-16",
    label: "Dec 16",
    confirmed: 3,
    deaths: 1,
    note: "China CDC confirms case 2 (woman, over 80; improving, still in hospital).",
    source: DON,
  },
  {
    date: "2026-12-18",
    label: "Dec 18",
    confirmed: 3,
    deaths: 1,
    note: "China notifies WHO. No secondary cases among contacts who completed follow-up.",
    source: DON,
  },
];

const monitoringData: MonitoringEntry[] = [
  {
    country: "China",
    flag: "🇨🇳",
    iso: "CN",
    confirmed: 3,
    deaths: 1,
    status: "3 confirmed, 1 death",
    detail:
      "Three cases in Urumqi, Xinjiang, all over 50 with underlying conditions; none a health worker. None travelled outside Urumqi in the 14 days before symptoms or reported contact with MERS cases, camels or camel products. No epidemiological link among them has been identified. 367 contacts identified (124 close, including 81 health workers).",
    source: DON,
    asOf: "2026-12-18",
    firstConfirmed: "2026-12-10",
  },
];

const spreadStops: SpreadStop[] = [
  {
    name: "Urumqi",
    location: "Xinjiang, China",
    coords: [87.617, 43.825],
    date: "2026-11-17",
    event: "Earliest hospital admission among the three cases. Source of infection undetermined.",
  },
];

const caseLocations: CaseLocation[] = [
  { country: "China (Urumqi)", flag: "🇨🇳", coords: [87.617, 43.825], confirmed: 3, deaths: 1, type: "case", asOf: "2026-12-18" },
];

const summary: OutbreakSummary = {
  countriesAffected: 1,
  contactsUnderFollowUp: 367,
  contactsLabel: "Contacts identified",
  contactsNote: "281 had completed 14-day observation by 16 December",
  spreadStatus: "No secondary cases reported",
  spreadNote: "Urumqi, Xinjiang · source of infection undetermined",
  lastReviewed: "2026-12-24",
  source: "WHO DON638 (China National Disease Control and Prevention Administration)",
};

export const mersChina2026: OutbreakDefinition = {
  slug: "mers-china-2026",
  disease: "MERS",
  pathogen: "MERS-CoV",
  status: "watch",
  source: { kind: "manual", ref: "Hand-curated from WHO Disease Outbreak News DON638 (2026)" },
  title: "MERS in China 2026",
  seoTitle: "MERS in China 2026: Urumqi Cases, Deaths & Map",
  searchLabel: "MERS China",
  keywords: ["mers china", "mers urumqi", "mers cov 2026", "mers outbreak 2026", "mers xinjiang", "is mers a new virus"],
  headings: {
    figures: "MERS cases and deaths in China",
    map: "Where MERS was reported in China",
    table: "MERS cases in China",
  },
  answerTemplate: "As of {date}, China had reported {cases} of MERS and {deaths} in Urumqi.",
  subtitle: "2026 China · MERS-CoV · Under watch · Unofficial dashboard",
  description:
    "Unofficial record of the three Middle East respiratory syndrome (MERS) cases, one of them fatal, that China reported to WHO from Urumqi on 18 December 2026. " +
    "MERS-CoV is a coronavirus first identified in 2012, not a new virus and not the virus that causes COVID-19. Dromedary camels are its main animal reservoir. " +
    "The source of these infections is undetermined and no secondary cases had been reported. " +
    "Globally, 2,649 cases and 967 deaths were reported to WHO from 2012 to 20 December 2026.",
  links: [
    { label: "WHO DON638", href: DON_URL },
    {
      label: "WHO China office update",
      href: "https://www.who.int/hongkongchina/news/detail/21-12-2026-who-update-on-three-cases-of-middle-east-respiratory-syndrome-(mers)-reported-in-urumqi",
    },
  ],
  shortName: "2026 MERS cases in China",
  places: "China",
  countries: ["China"],
  dataset: {
    name: "2026 MERS cases in Urumqi, China: confirmed cases and deaths",
    description: "Hand-curated cumulative confirmed MERS-CoV cases and deaths reported from Urumqi, China in 2026.",
    isBasedOn: DON_URL,
  },
  credit: "figures from WHO Disease Outbreak News",
  map: { center: [87.6, 43.8], zoom: 3.5, stopsLabel: "City reporting cases" },
  metrics: {
    serialInterval: null,
    rtNote: "Rt is not reported: three cases with no identified link give nothing to estimate transmission from.",
    caseToDeathDays: null,
  },
  casesTimeline,
  monitoringData,
  spreadStops,
  caseLocations,
  summary,
};
