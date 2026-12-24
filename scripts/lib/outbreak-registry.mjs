// Script-side registry of every outbreak in src/data/outbreaks/. Plain `.mjs`
// (the scripts run on bare `node`, no TypeScript), so it mirrors the slug, status
// and source of src/data/outbreaks/*.ts; tests/outbreak-registry.test.ts fails if
// the two drift apart. Only entries with `toll` get automatic figures (from a Wikipedia
// infobox, or from an official weekly source when `toll.adapter` says so) and only
// entries with `feed` get a news feed; a hand-curated record has neither.

import { resolve } from "node:path";

export const USER_AGENT =
  "virustracer/1.0 (https://outbreakfiles.com; https://github.com/aristidesnakos/virustracer; death-toll tracker)";

const gnews = (q) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;

// Article-text sources. Google News RSS gives only "<headline> <publisher>", so the model was
// summarising headlines; these carry real text. Chosen 2026-11-08 with scripts/probe-feeds.mjs
// (workflow run 42487722439) and recorded in docs/public-data-sources.md. In each `sources` list
// they come BEFORE the Google News queries: duplicate headlines are dropped in feed order, so the
// copy that carries text must be read first. A source may set `format` ("who-don-api" for JSON)
// `match` (lower-case terms that replace the outbreak's keyword filter for that source) and
// `titlesRepeat` (successive reports share one title, so dedupe by title and date).
const WHO_DON = {
  name: "WHO Disease Outbreak News",
  // JSON (OData), not RSS: parsed by whoDonItems in scripts/lib/feed-items.mjs.
  url: "https://www.who.int/api/news/diseaseoutbreaknews?$orderby=PublicationDateAndTime%20desc&$top=30",
  format: "who-don-api",
  source: "WHO",
  // Every update of a running outbreak has the same title: tell them apart by date too
  // (probe run 42488165786 kept 2 of 15 Ebola DONs before this).
  titlesRepeat: true,
};
const CIDRAP_ALL = { name: "CIDRAP", url: "https://www.cidrap.umn.edu/news/all/rss", source: "CIDRAP" };
const ECDC_THREATS = {
  name: "ECDC Communicable Disease Threats",
  url: "https://www.ecdc.europa.eu/en/taxonomy/term/1310/feed",
  source: "ECDC",
};

/** Statuses the scheduled workflow keeps fetching. `over` is left alone. */
export const AUTOMATED_STATUSES = ["active", "waning", "watch"];

export const OUTBREAKS = [
  {
    slug: "ebola-bundibugyo-2026",
    status: "active",
    disease: "Ebola",
    toll: {
      // Exact title of the English Wikipedia article whose lead section holds an
      // `{{Infobox outbreak}}` with confirmed_cases / deaths fields. Redirects are followed.
      page: "2026_Ebola_epidemic",
      source: "Wikipedia infobox (cites INSP DRC / WHO)",
    },
    feed: {
      sources: [
        {
          name: "WHO News",
          // WHO general news RSS: not outbreak-specific, so keyword filtered.
          url: "https://www.who.int/rss-feeds/news-english.xml",
          source: "WHO",
        },
        WHO_DON,
        CIDRAP_ALL,
        ECDC_THREATS,
        { name: "ECDC news", url: "https://www.ecdc.europa.eu/en/taxonomy/term/1307/feed", source: "ECDC" },
        { name: "Google News — Ebola death toll", url: gnews("Ebola Congo death toll"), source: "News" },
        { name: "Google News — Bundibugyo outbreak", url: gnews("Ebola Bundibugyo outbreak"), source: "News" },
        {
          name: "Google News — WHO DON",
          // Specifically tracks WHO disease outbreak news.
          url: gnews('WHO "disease outbreak news" Ebola Bundibugyo'),
          source: "WHO",
        },
      ],
      // Strong terms match on their own; each contextual term also needs outbreak context.
      strongKeywords: ["ebola", "bundibugyo", "ebola virus disease", "filovirus"],
      contextualKeywords: [{ term: "ituri", needsOneOf: ["outbreak", "virus", "cases", "deaths"] }],
      // Used in the summary and extraction prompts.
      subject: "the 2026 Bundibugyo Ebola outbreak (DR Congo & Uganda)",
      extraction: {
        scope: `If — and only if — the article reports a SPECIFIC COUNTRY OTHER THAN DR CONGO (which is already curated) with Ebola cases, deaths, suspected cases, or contacts RELATED TO THE 2026 BUNDIBUGYO OUTBREAK (e.g. Uganda, Rwanda, Burundi, South Sudan, Kenya, Tanzania, or an imported/medevac case in Europe or the US), return JSON:`,
        exclusions: `If the article is only about DR Congo, OR does not mention a specific country, OR the data is from a historical/different outbreak (2014–16 West Africa, 2018–20 Kivu, 2025 Kasai/Uganda Sudan-virus), OR the country is merely "on alert" or preparing without reported cases/deaths/contacts, return:`,
      },
    },
  },
  {
    slug: "measles-bangladesh-2026",
    status: "active",
    disease: "Measles",
    toll: {
      // The infobox's `deaths` field holds two figures (deaths among confirmed cases, then
      // all cases). parseInfobox keeps the confirmed-case one, the same definition as Ebola;
      // the all-cases figure (confirmed plus suspected) is not stored in snapshots.
      page: "2026_Bangladesh_measles_outbreak",
      source: "Wikipedia infobox (cites DGHS Bangladesh)",
      // `recovery_cases` here is hospital discharges (a count of suspected plus confirmed
      // patients), not recoveries among confirmed cases, so it would give a meaningless
      // "resolved" fatality ratio. Left out of the snapshots.
      ignoreFields: ["recovered"],
    },
    feed: {
      sources: [
        {
          name: "WHO News",
          // WHO general news RSS: not outbreak-specific, so keyword filtered.
          url: "https://www.who.int/rss-feeds/news-english.xml",
          source: "WHO",
        },
        WHO_DON,
        {
          name: "The Daily Star (Bangladesh) — health",
          url: "https://www.thedailystar.net/health/rss.xml",
          source: "News",
          // A Dhaka paper's health section rarely says "Bangladesh": match on the disease alone.
          match: ["measles"],
        },
        { name: "Google News — Bangladesh measles outbreak", url: gnews("Bangladesh measles outbreak"), source: "News" },
        { name: "Google News — Bangladesh measles deaths", url: gnews("Bangladesh measles deaths"), source: "News" },
        {
          name: "Google News — measles vaccination Bangladesh",
          url: gnews("Bangladesh measles vaccination campaign DGHS"),
          source: "News",
        },
      ],
      // Measles is in the news worldwide (US, Canada, Europe...), so "measles" alone must
      // not pass. No strong keywords: an item needs Bangladesh context AND the word measles.
      strongKeywords: [],
      contextualKeywords: [
        { term: "bangladesh", needsOneOf: ["measles"] },
        // Headlines such as "Measles death toll reaches 1,009" omit the country; a Dhaka
        // outlet or the health directorate (DGHS) named in the item supplies it.
        { term: "dhaka", needsOneOf: ["measles"] },
        { term: "dghs", needsOneOf: ["measles"] },
        { term: "bdnews24", needsOneOf: ["measles"] },
        { term: "prothom alo", needsOneOf: ["measles"] },
        { term: "tbsnews", needsOneOf: ["measles"] },
      ],
      // Used in the summary and extraction prompts.
      subject: "the 2026 measles outbreak in Bangladesh",
      extraction: {
        scope: `If — and only if — the article reports a SPECIFIC COUNTRY OTHER THAN BANGLADESH (which is already curated) with measles cases, deaths, or suspected cases LINKED TO THE 2026 BANGLADESH OUTBREAK (e.g. a case imported from Bangladesh into India, Myanmar, Nepal, the UK, the Gulf states or elsewhere, or a cluster traced to travellers or Rohingya refugees from Bangladesh), return JSON:`,
        exclusions: `If the article is only about Bangladesh, OR does not mention a specific country, OR the cases belong to a different measles outbreak (the US, Canada, Mexico, Europe, Afghanistan, Yemen, the DR Congo, or any outbreak with no stated link to Bangladesh), OR the country is merely on alert, vaccinating or preparing without reported linked cases or deaths, return:`,
      },
    },
  },
  {
    slug: "measles-us-2026",
    status: "active",
    disease: "Measles",
    toll: {
      // No Wikipedia article has an outbreak infobox for the national picture (checked
      // 2026-11-02), so the figures come from the CDC's own page, which it updates weekly
      // (confirmed cases reported as of noon on Thursday). Parsed by scripts/lib/cdc.mjs
      // from three documents that must agree: the page, the data file behind its summary
      // table and the per-jurisdiction map data.
      adapter: "cdc-measles",
      // The year the CDC counts cases by (rash onset). When the page moves on to the next
      // year the reader stops with a notice instead of storing a different year's totals.
      year: 2026,
      pageUrl: "https://www.cdc.gov/measles/data-research/index.html",
      hospUrl: "https://www.cdc.gov/wcms/vizdata/measles/measles_hosp.json",
      mapUrl: "https://www.cdc.gov/wcms/vizdata/measles/MeaslesCasesMap.json",
      rawPrefix: "cdc-measles-us",
      source: "CDC measles cases and outbreaks page",
    },
    feed: {
      sources: [
        { name: "CIDRAP — measles", url: "https://www.cidrap.umn.edu/news/78/rss", source: "CIDRAP" },
        { name: "Google News — US measles cases", url: gnews("US measles cases CDC"), source: "News" },
        { name: "Google News — Pennsylvania measles outbreak", url: gnews("Pennsylvania measles outbreak"), source: "News" },
        { name: "Google News — measles outbreak United States", url: gnews("measles outbreak United States 2026"), source: "News" },
      ],
      // Measles is in the news worldwide, so "measles" alone must not pass: an item needs a
      // US marker too. "cdc" is on the list because the usual headline is "CDC reports N
      // measles cases". Bangladesh's own feed needs Bangladesh context, so the two do not
      // collect each other's stories.
      strongKeywords: [],
      contextualKeywords: [
        {
          term: "measles",
          needsOneOf: [
            "cdc",
            "united states",
            "u.s.",
            "us measles",
            "pennsylvania",
            "south carolina",
            "utah",
            "texas",
            "wisconsin",
            "kentucky",
            "ohio",
            "virginia",
            "new york",
            "florida",
            "arizona",
          ],
        },
      ],
      // Used in the summary and extraction prompts.
      subject: "the 2026 measles outbreaks in the United States",
      extraction: {
        scope: `If — and only if — the article reports a SPECIFIC COUNTRY OTHER THAN THE UNITED STATES (which is already curated) with measles cases, deaths, or suspected cases LINKED TO THE 2026 US OUTBREAKS (e.g. a case in Canada or Mexico traced to a US outbreak, or an exported case after travel from an affected US state), return JSON:`,
        exclusions: `If the article is only about the United States, OR does not mention a specific country, OR the cases belong to a different measles outbreak (Canada's, Mexico's, Bangladesh's, Europe's, or any outbreak with no stated link to the US), OR the country is merely on alert, vaccinating or preparing without reported linked cases or deaths, return:`,
      },
    },
  },
  {
    slug: "west-nile-greece-2026",
    status: "active",
    disease: "West Nile virus",
    toll: {
      // No Wikipedia article has an outbreak infobox for this, so the figures come from
      // EODY's own weekly report (a PDF, Greek most weeks), found through EODY's
      // announcements RSS feed. Parsed by scripts/lib/eody.mjs; needs `pdftotext`.
      adapter: "eody-report",
      feedUrl: "https://eody.gov.gr/el/anakoinoseis.html?format=feed&type=rss",
      // Every weekly report's RSS title: "Εβδομαδιαία έκθεση επιτήρησης της λοίμωξης από
      // ιό του Δυτικού Νείλου, 01-10-2026" (weekly surveillance report, West Nile virus).
      titleIncludes: "Δυτικού Νείλου",
      rawPrefix: "eody-wnv",
      source: "EODY weekly West Nile virus report",
    },
    feed: {
      sources: [
        ECDC_THREATS,
        { name: "Greek Reporter", url: "https://greekreporter.com/feed/", source: "News" },
        { name: "Google News — West Nile virus Greece", url: gnews("West Nile virus Greece"), source: "News" },
        { name: "Google News — West Nile Greece deaths", url: gnews("West Nile Greece deaths EODY"), source: "News" },
        { name: "Google News — West Nile Attica", url: gnews("West Nile virus Attica"), source: "News" },
      ],
      // "West Nile" alone is in the news every summer in the US, Italy and elsewhere, so an
      // item needs the virus AND a Greek place or the Greek health agency.
      strongKeywords: [],
      contextualKeywords: [
        {
          term: "west nile",
          needsOneOf: ["greece", "greek", "athens", "attica", "eody", "npho", "thessaly", "larissa", "thessaloniki", "macedonia"],
        },
      ],
      // Used in the summary and extraction prompts.
      subject: "the 2026 West Nile virus season in Greece",
      extraction: {
        scope: `If — and only if — the article reports a SPECIFIC COUNTRY OTHER THAN GREECE (which is already curated) with West Nile virus cases or deaths ACQUIRED IN GREECE in 2026 (e.g. a traveller infected in Greece and diagnosed in the UK, Germany or elsewhere), return JSON:`,
        exclusions: `If the article is only about Greece, OR does not mention a specific country, OR the cases were acquired locally in that other country (Italy, Spain, Romania, the US or anywhere else has its own West Nile season), OR the country is merely on alert, return:`,
      },
    },
  },
  {
    slug: "candida-auris-us-2026",
    status: "active",
    disease: "Candida auris",
    toll: {
      // No Wikipedia infobox and no CDC page with a running national total, so the figures
      // come from CDC's weekly notifiable-disease table (NNDSS Weekly Data, x9gk-5huc on
      // data.cdc.gov), parsed by scripts/lib/nndss.mjs. One week's rows must add up (states
      // to regions, regions to U.S. Residents, the parts to Total) before anything is stored.
      adapter: "cdc-nndss",
      // The MMWR year the cumulative counts belong to. When the table moves on to the next
      // year the reader logs a notice; the status and this year are then set by hand.
      year: 2026,
      labels: { clinical: "Candida auris, clinical", screening: "Candida auris, screening" },
      datasetUrl: "https://data.cdc.gov/NNDSS/NNDSS-Weekly-Data/x9gk-5huc",
      rawPrefix: "cdc-nndss-auris",
      source: "CDC NNDSS weekly table (Candida auris, clinical)",
    },
    feed: {
      sources: [
        CIDRAP_ALL,
        { name: "Google News — Candida auris cases", url: gnews('"Candida auris" cases'), source: "News" },
        { name: "Google News — C. auris outbreak", url: gnews('"C. auris" outbreak'), source: "News" },
        { name: "Google News — Candida auris nursing home", url: gnews('"Candida auris" nursing home OR hospital'), source: "News" },
      ],
      // "auris" is specific enough on its own; "fungus" needs a drug-resistance or
      // healthcare context so generic fungus stories (crops, mushrooms) do not pass.
      strongKeywords: ["candida auris", "c. auris", "candidozyma auris"],
      contextualKeywords: [{ term: "fungus", needsOneOf: ["drug-resistant", "superbug", "hospital", "nursing home", "cdc"] }],
      // Used in the summary and extraction prompts.
      subject: "Candida auris (C. auris) infections in the United States in 2026",
      extraction: {
        scope: `If — and only if — the article reports a SPECIFIC COUNTRY OTHER THAN THE UNITED STATES (which is already curated) with Candida auris cases LINKED TO US CASES IN 2026 (e.g. a patient transferred from a US hospital, or a cluster traced to a US facility), return JSON:`,
        exclusions: `If the article is only about the United States, OR does not mention a specific country, OR the cases have no stated link to the US (C. auris circulates in many countries on its own), OR it is research or a general explainer without reported cases, return:`,
      },
    },
  },
  {
    // Under watch. Headline figures are read from WHO; the country table and map in
    // src/data/outbreaks/mers-2026.ts are kept by hand.
    slug: "mers-2026",
    status: "watch",
    disease: "MERS",
    toll: {
      // scripts/lib/who-mers.mjs: the year's figure is WHO's all-time total minus `baseline`.
      adapter: "who-mers",
      year: 2026,
      // All-time total at the end of 2025 (WHO DON 2025-DON591, as of 21 December 2025).
      baseline: { cases: 2635, deaths: 964 },
      donUrl: "https://www.who.int/api/news/diseaseoutbreaknews?$orderby=PublicationDateAndTime%20desc&$top=100",
      reportsPageUrl: "https://www.emro.who.int/health-topics/mers-cov/mers-outbreaks.html",
      rawPrefix: "who-mers",
      source: "WHO global MERS total, less the end-2025 total",
    },
    feed: {
      sources: [
        WHO_DON,
        CIDRAP_ALL,
        ECDC_THREATS,
        { name: "Google News — MERS China", url: gnews("MERS China Urumqi"), source: "News" },
        { name: "Google News — MERS-CoV", url: gnews("MERS-CoV cases"), source: "News" },
        { name: "Google News — MERS Saudi Arabia", url: gnews("MERS coronavirus Saudi Arabia"), source: "News" },
      ],
      // Bare "mers" is inside "farmers" and "summers", so it needs MERS context.
      strongKeywords: ["mers-cov", "middle east respiratory syndrome"],
      contextualKeywords: [{ term: "mers", needsOneOf: ["urumqi", "xinjiang", "coronavirus", "camel", "saudi"] }],
      // Used in the summary and extraction prompts.
      subject: "MERS-CoV cases worldwide in 2026",
      extraction: {
        scope: `If — and only if — the article reports a SPECIFIC COUNTRY OTHER THAN SAUDI ARABIA, QATAR AND CHINA (which are already curated) with MERS cases, deaths or contacts IN 2026, return JSON:`,
        exclusions: `If the article is only about Saudi Arabia, Qatar or China, OR does not mention a specific country, OR the cases are from before 2026 (e.g. South Korea in 2015 or France in 2025), OR the country is merely on alert, return:`,
      },
    },
  },
  {
    // Archived, hand-curated record (src/data/outbreaks/hantavirus-mv-hondius-2026.ts).
    // No `toll` and no `feed`: nothing here is fetched, and status "over" keeps it
    // out of the scheduled runs. Its live.json is a frozen news record.
    slug: "hantavirus-mv-hondius-2026",
    status: "over",
    disease: "Hantavirus",
  },
];

/**
 * Which reader produces an outbreak's toll: "wikipedia" (the default, `toll.page`),
 * "eody-report" (EODY's weekly report PDF), "cdc-measles" (the CDC's national measles
 * page and its two data files) or "cdc-nndss" (CDC's weekly notifiable-disease table on
 * data.cdc.gov) or "who-mers" (WHO's global MERS total). Null when the outbreak has no toll.
 * @returns {"wikipedia" | "eody-report" | "cdc-measles" | "cdc-nndss" | "who-mers" | null}
 */
export function tollAdapter(outbreak) {
  if (!outbreak?.toll) return null;
  return outbreak.toll.adapter ?? "wikipedia";
}

export function getOutbreak(slug) {
  return OUTBREAKS.find((o) => o.slug === slug);
}

/**
 * Outbreaks to process: the one named by `--outbreak=<slug>`, otherwise every
 * outbreak whose status is automated. Throws on an unknown slug so a typo in the
 * workflow is loud rather than a silent no-op.
 */
export function selectOutbreaks(argv = process.argv.slice(2)) {
  const flag = argv.find((a) => a.startsWith("--outbreak="));
  if (flag) {
    const slug = flag.slice("--outbreak=".length);
    const found = getOutbreak(slug);
    if (!found) throw new Error(`Unknown outbreak "${slug}". Known: ${OUTBREAKS.map((o) => o.slug).join(", ")}`);
    return [found];
  }
  return OUTBREAKS.filter((o) => AUTOMATED_STATUSES.includes(o.status));
}

/**
 * Outbreaks whose cited links the archiver keeps: the one named by `--outbreak=<slug>`,
 * otherwise every registered outbreak, including finished ones. Unlike fetching,
 * archiving matters most for past records, whose sources are the likeliest to rot.
 * @param {string[]} [argv]
 */
export function selectArchivableOutbreaks(argv = process.argv.slice(2)) {
  return argv.some((a) => a.startsWith("--outbreak=")) ? selectOutbreaks(argv) : [...OUTBREAKS];
}

/**
 * `selectOutbreaks`, keeping only entries that have `key` ("toll" or "feed").
 * An outbreak named with --outbreak that lacks it (e.g. a hand-curated record) is
 * skipped with a log line rather than an error, so the run still exits cleanly.
 * @param {"toll" | "feed"} key
 * @param {string[]} [argv]
 * @param {(msg: string) => void} [log]
 */
export function selectOutbreaksWith(key, argv = process.argv.slice(2), log = console.log) {
  const selected = selectOutbreaks(argv);
  const kept = selected.filter((o) => o[key]);
  for (const o of selected) {
    if (!o[key]) log(`Skipping ${o.slug}: it has no ${key} source configured.`);
  }
  return kept;
}

/** data/outbreaks/<slug>/<file>.json under `root` (the repository root). */
export function dataFile(root, slug, file) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Invalid outbreak slug: ${slug}`);
  return resolve(root, "data", "outbreaks", slug, `${file}.json`);
}
