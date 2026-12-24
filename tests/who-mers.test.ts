import { describe, it, expect } from "vitest";
import { isWhoUrl, monthlyReportLinks, parseMersTotal, snapshotFromTotal } from "../scripts/lib/who-mers.mjs";

const toll = { year: 2026, baseline: { cases: 2635, deaths: 964 }, source: "WHO" };

describe("parseMersTotal", () => {
  it("reads the monthly report, dated by the end of its month", () => {
    const text = `MERS SITUATION UPDATE February 2026 Issue date: 3 March 2026
      - From April 2012 to date, a total of 2646 laboratory-confirmed cases of Middle East respiratory
      syndrome (MERS) were reported globally, with 966 associated deaths at a case-fatality ratio (CFR) of`;
    expect(parseMersTotal(text)).toEqual({ ok: true, asOf: "2026-02-28", cases: 2646, deaths: 966 });
  });

  it("reads both wordings of Disease Outbreak News", () => {
    expect(parseMersTotal("Between 2012 and 20 December 2026, a cumulative 2649 cases and 967 deaths have been reported")).toEqual({
      ok: true, asOf: "2026-12-20", cases: 2649, deaths: 967,
    });
    expect(
      parseMersTotal("As of 5 October 2026, WHO had been notified of 2643 laboratory-confirmed MERS cases globally, including 965 deaths, since"),
    ).toEqual({ ok: true, asOf: "2026-10-05", cases: 2643, deaths: 965 });
  });

  it("refuses a text with no total, or with totals that disagree", () => {
    expect(parseMersTotal("Two cases were reported from Qatar.").ok).toBe(false);
    expect(
      parseMersTotal("Between 2012 and 1 May 2026, a cumulative 5 cases and 1 deaths. Between 2012 and 1 May 2026, a cumulative 6 cases and 1 deaths.").ok,
    ).toBe(false);
  });
});

describe("snapshotFromTotal", () => {
  it("subtracts the end-of-2025 total", () => {
    expect(snapshotFromTotal({ asOf: "2026-12-20", cases: 2649, deaths: 967 }, toll, "u")).toMatchObject({ confirmed: 14, deaths: 3 });
  });
  it("ignores a total from another year", () => {
    expect(snapshotFromTotal({ asOf: "2025-12-21", cases: 2635, deaths: 964 }, toll, "u")).toBeNull();
  });
});

describe("monthly report links", () => {
  const html = `<a href="https://applications.emro.who.int/docs/B.pdf" target="_blank">MERS situation update, March 2026</a>
    <a href="https://applications.emro.who.int/docs/A.pdf">MERS situation update, August 2025</a>
    <a href="https://example.org/C.pdf">MERS situation update, April 2026</a>`;
  it("keeps this year's reports on WHO hosts", () => {
    expect(monthlyReportLinks(html, 2026)).toEqual([{ url: "https://applications.emro.who.int/docs/B.pdf", asOf: "2026-03-31" }]);
    expect(isWhoUrl("http://www.who.int/x")).toBe(false);
  });
});
