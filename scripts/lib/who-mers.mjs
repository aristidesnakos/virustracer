// MERS-CoV figures from WHO's own publications. Pure helpers, unit-tested in
// tests/who-mers.test.ts.
//
// Neither source publishes a count for the current year. Both state the all-time global
// total in one sentence, so the year's figure is that total minus the total at the end of
// the previous year (`toll.baseline` in the script registry):
//  - the Eastern Mediterranean office's monthly "MERS situation update" (a PDF), which
//    runs to the end of the month in its title;
//  - a Disease Outbreak News item on MERS, which gives its own "as of" date. Not every
//    item states a total; those are simply not readings.

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const HOSTS = new Set(["www.who.int", "www.emro.who.int", "applications.emro.who.int"]);

/** True for an https URL on one of the three WHO hosts the reader uses. */
export function isWhoUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}

const iso = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const flat = (s) => String(s).replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
const num = (s) => Number(s.replace(/,/g, ""));
const N = String.raw`(\d{1,3}(?:,\d{3})+|\d+)`;

/** A DON's prose as plain text: the fields that may carry the global total. */
export function donText(item) {
  return flat(
    [item.Summary, item.Overview, item.Assessment]
      .map((s) => String(s ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&"))
      .join(" "),
  );
}

/**
 * The all-time global total a WHO document states, or ok:false. Handles the monthly
 * report and the two wordings seen in Disease Outbreak News.
 * @param {string} text
 * @returns {{ok: true, asOf: string, cases: number, deaths: number} | {ok: false, reason: string}}
 */
export function parseMersTotal(text) {
  const t = flat(text);
  const found = [];
  const day = String.raw`(\d{1,2}) ([A-Z][a-z]+) (\d{4})`;
  const date = (d, m, y) => (MONTHS.includes(m.toLowerCase()) ? iso(Number(y), MONTHS.indexOf(m.toLowerCase()), Number(d)) : null);

  const title = t.match(/MERS SITUATION UPDATE ([A-Za-z]+) (\d{4})/i);
  const monthly = t.match(new RegExp(`From April 2012 to date, a total of ${N} laboratory-confirmed cases .{0,160}?reported globally, with ${N} associated deaths`, "i"));
  if (title && monthly && MONTHS.includes(title[1].toLowerCase())) {
    // Day 0 of the next month is the last day of this one.
    const asOf = iso(Number(title[2]), MONTHS.indexOf(title[1].toLowerCase()) + 1, 0);
    found.push({ asOf, cases: num(monthly[1]), deaths: num(monthly[2]) });
  }
  for (const m of t.matchAll(new RegExp(`Between 2012 and ${day}, a cumulative ${N} cases and ${N} deaths`, "g"))) {
    found.push({ asOf: date(m[1], m[2], m[3]), cases: num(m[4]), deaths: num(m[5]) });
  }
  for (const m of t.matchAll(new RegExp(`As of ${day}, (?:WHO had been notified of|a total of) ${N} laboratory-confirmed [^.]{0,120}?(?:including|with) ${N} (?:associated )?deaths`, "g"))) {
    found.push({ asOf: date(m[1], m[2], m[3]), cases: num(m[4]), deaths: num(m[5]) });
  }

  if (found.length === 0) return { ok: false, reason: "no sentence with the global total" };
  const [first] = found;
  if (found.some((f) => f.asOf === null || f.asOf !== first.asOf || f.cases !== first.cases || f.deaths !== first.deaths)) {
    return { ok: false, reason: "the document states totals that disagree" };
  }
  return { ok: true, ...first };
}

/** The monthly reports linked from WHO EMRO's MERS page, for `year` and later, oldest first. */
export function monthlyReportLinks(html, year) {
  const out = new Map();
  for (const m of String(html).matchAll(/href="([^"]+\.pdf)"[^>]*>\s*(?:<[^>]+>\s*)*MERS situation update,?\s*([A-Za-z]+)\s+(\d{4})/gi)) {
    const month = MONTHS.indexOf(m[2].toLowerCase());
    if (month < 0 || Number(m[3]) < year || !isWhoUrl(m[1])) continue;
    const asOf = iso(Number(m[3]), month + 1, 0);
    out.set(asOf, { url: m[1], asOf });
  }
  return [...out.values()].sort((a, b) => a.asOf.localeCompare(b.asOf));
}

/**
 * A snapshot for the year from an all-time total, or null when the total is not from
 * `toll.year` (an older document, or the next year's, which needs a new baseline).
 */
export function snapshotFromTotal(total, toll, sourceUrl) {
  if (Number(total.asOf.slice(0, 4)) !== toll.year) return null;
  return {
    date: total.asOf,
    confirmed: total.cases - toll.baseline.cases,
    suspected: null,
    deaths: total.deaths - toll.baseline.deaths,
    recovered: null,
    source: toll.source,
    sourceUrl,
  };
}
