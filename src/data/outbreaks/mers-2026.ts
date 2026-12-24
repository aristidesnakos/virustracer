import type {
  CaseDataPoint,
  CaseLocation,
  MonitoringEntry,
  OutbreakDefinition,
  OutbreakSummary,
  SpreadStop,
} from "./types";

// Under watch: MERS-CoV cases reported worldwide in 2026. Curated by hand from WHO,
// read on 24 December 2026: Disease Outbreak News for Saudi Arabia (15 October, cases
// to 5 October), Qatar DON626 (13 November) and China DON638 (20 December), and the
// Eastern Mediterranean office's "MERS situation update, November 2026" (issued
// 3 December), which adds one fatal Saudi case that no Disease Outbreak News lists yet.
// There is no toll.json; only the news feed is automatic. When WHO reports more, add
// rows here by hand and move `summary.lastReviewed`.
//
// The 14 cases and 3 deaths below match the rise in WHO's all-time total, from 2,635
// cases and 964 deaths (21 December 2025, DON591) to 2,649 and 967 (20 December 2026,
// DON638).
const WHO = "https://www.who.int/emergencies/disease-outbreak-news/item";
const SA_URL = `${WHO}/middle-east-respiratory-syndrome-coronavirus---kingdom-of-saudi-arabia`;
const QA_URL = `${WHO}/2026-DON626`;
const CN_URL = `${WHO}/2026-DON638`;
const EMRO_URL = "https://applications.emro.who.int/docs/WHOEMCSR891E-eng.pdf";
const EMRO = "WHO EMRO MERS situation update, November 2026";
const SA = "WHO DON, Saudi Arabia (15 October 2026)";
const QA = "WHO DON626, Qatar (13 November 2026)";
const CN = "WHO DON638, China (20 December 2026)";

// Running 2026 count, dated by laboratory confirmation of each case. A death is
// counted with its case: WHO gives no date for the Saudi deaths. The November Saudi
// case has no published confirmation date and is placed at the end of that month.
function row(date: string, label: string, confirmed: number, deaths: number, note: string, source: string): CaseDataPoint {
  return { date, label, confirmed, deaths, note, source };
}

const casesTimeline: CaseDataPoint[] = [
  row("2026-03-19", "Mar 19", 1, 0, "Saudi Arabia: Al Jouf", SA),
  row("2026-04-22", "Apr 22", 2, 1, "Saudi Arabia: Taif (the patient later died)", SA),
  row("2026-05-27", "May 27", 3, 1, "Saudi Arabia: Hafr Al-Batin", SA),
  row("2026-08-05", "Aug 5", 4, 1, "Qatar: first case there since 2022", QA),
  row("2026-08-08", "Aug 8", 5, 1, "Saudi Arabia: Riyadh", SA),
  row("2026-08-23", "Aug 23", 6, 1, "Saudi Arabia: Riyadh", SA),
  row("2026-08-24", "Aug 24", 7, 1, "Saudi Arabia: Tabuk", SA),
  row("2026-08-25", "Aug 25", 8, 1, "Qatar: second case", QA),
  row("2026-09-19", "Sep 19", 9, 1, "Saudi Arabia: Taif", SA),
  row("2026-09-21", "Sep 21", 10, 1, "Saudi Arabia: Arar", SA),
  row("2026-11-30", "Nov", 11, 2, "Saudi Arabia: one case with onset in November, who died", EMRO),
  row("2026-12-10", "Dec 10", 12, 2, "China: Urumqi, first of three cases", CN),
  row("2026-12-12", "Dec 12", 13, 3, "China: case who died on 2 December confirmed", CN),
  row("2026-12-16", "Dec 16", 14, 3, "China: third case confirmed", CN),
];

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
  source: { kind: "manual", ref: "Hand-curated from WHO Disease Outbreak News (2026)" },
  title: "MERS in 2026",
  seoTitle: "MERS 2026: Cases by Country, Deaths & Map",
  searchLabel: "MERS 2026",
  keywords: ["mers 2026", "mers cases by country", "mers cov 2026", "mers china", "mers saudi arabia", "is mers a new virus"],
  headings: {
    figures: "MERS cases and deaths in 2026",
    map: "Where MERS was reported in 2026",
    table: "MERS cases by country in 2026",
  },
  answerTemplate: "WHO’s reports list {cases} of MERS and {deaths} in 2026, the latest dated {date}.",
  subtitle: "2026 worldwide · MERS-CoV · Under watch · Unofficial dashboard",
  description:
    "Unofficial record of Middle East respiratory syndrome (MERS) cases reported in 2026. " +
    "MERS-CoV is a coronavirus first identified in 2012, not a new virus and not the virus that causes COVID-19; dromedary camels are its main animal reservoir. " +
    "WHO’s reports for Saudi Arabia, Qatar and China list 14 cases and 3 deaths. " +
    "WHO had counted 2,649 cases and 967 deaths worldwide since 2012 as of 20 December 2026.",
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
    description: "Hand-curated running count of confirmed MERS-CoV cases and deaths listed in WHO Disease Outbreak News and EMRO situation updates for 2026.",
    isBasedOn: CN_URL,
  },
  credit: "figures from WHO reports",
  map: { stopsLabel: "First 2026 case in each country" },
  metrics: {
    serialInterval: null,
    rtNote: "Rt is not reported: these are mostly unlinked, sporadic cases, so their count says nothing reliable about transmission.",
    caseToDeathDays: null,
  },
  casesTimeline,
  monitoringData,
  spreadStops,
  caseLocations,
  summary,
};
