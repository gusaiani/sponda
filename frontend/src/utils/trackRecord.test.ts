import { describe, expect, it } from "vitest";
import { translatorFor } from "../i18n/dictionaries";
import type { Locale } from "../i18n/types";
import { IBOVESPA_RETURN, POEMA_PERIOD, POEMA_RETURN } from "./branding";
import trackRecordFixture from "./trackRecord.fixture.json";
import {
  PORTUGUESE_PERIOD_SHAPE,
  PORTUGUESE_RETURN_SHAPE,
  composeTrackRecordLine,
  localizedPeriod,
  localizedReturn,
  trackRecordLine,
} from "./trackRecord";

const SAMPLE_PERIOD = "jan/2017-set/2026";

describe("localizedReturn", () => {
  it.each<[Locale, string]>([
    ["pt", "382,73%"],
    ["es", "382,73%"],
    ["fr", "382,73%"],
    ["de", "382,73%"],
    ["it", "382,73%"],
    ["en", "382.73%"],
    ["zh", "382.73%"],
  ])("writes the decimal separator the %s reader expects", (locale, expected) => {
    expect(localizedReturn("382,73%", locale)).toBe(expected);
  });

  it("keeps a trailing zero", () => {
    expect(localizedReturn("209,40%", "en")).toBe("209.40%");
  });

  it("keeps a whole number whole", () => {
    expect(localizedReturn("10%", "en")).toBe("10%");
  });

  it("reads the Portuguese thousands separator", () => {
    expect(localizedReturn("1.234,50%", "en")).toBe("1,234.50%");
    expect(localizedReturn("1.234,50%", "pt")).toBe("1.234,50%");
  });

  it("returns a figure it cannot read unchanged", () => {
    expect(localizedReturn("n/d", "en")).toBe("n/d");
  });

  it.each(["382.73%", "1234.50%", "38.27,3%"])(
    "does not read the dots in %s as thousands separators",
    (englishFormatted) => {
      expect(localizedReturn(englishFormatted, "en")).toBe(englishFormatted);
    },
  );

  it("keeps the sign of a negative return as the hyphen Poema writes", () => {
    expect(localizedReturn("-12,30%", "en")).toBe("-12.30%");
    expect(localizedReturn("-12,30%", "pt")).toBe("-12,30%");
  });
});

describe("localizedPeriod", () => {
  it.each<[Locale, string]>([
    ["pt", "jan/2017-set/2026"],
    ["en", "Jan 2017 to Sep 2026"],
    ["es", "ene 2017 a sep 2026"],
    ["fr", "janv 2017 à sept 2026"],
    ["de", "Jan 2017 bis Sep 2026"],
    ["it", "da gen 2017 a set 2026"],
    ["zh", "2017年1月至2026年9月"],
  ])("names the months in %s", (locale, expected) => {
    expect(localizedPeriod(SAMPLE_PERIOD, translatorFor(locale))).toBe(expected);
  });

  it("returns a period it cannot read unchanged", () => {
    expect(localizedPeriod("2024", translatorFor("en"))).toBe("2024");
    expect(localizedPeriod("xyz/2017-set/2026", translatorFor("en"))).toBe("xyz/2017-set/2026");
  });
});

describe("the published track record", () => {
  it("is written in a shape the footer can localize", () => {
    expect(POEMA_RETURN).toMatch(PORTUGUESE_RETURN_SHAPE);
    expect(IBOVESPA_RETURN).toMatch(PORTUGUESE_RETURN_SHAPE);
    expect(POEMA_PERIOD).toMatch(PORTUGUESE_PERIOD_SHAPE);
    expect(localizedPeriod(POEMA_PERIOD, translatorFor("en"))).toMatch(
      /^[A-Z][a-z]{2} \d{4} to [A-Z][a-z]{2} \d{4}$/,
    );
  });

  it("reads in Portuguese exactly as the emails quote it", () => {
    expect(trackRecordLine(translatorFor("pt"), "pt")).toBe(
      `Retorno acumulado da Poema: ${POEMA_RETURN} vs Ibovespa: ${IBOVESPA_RETURN} (${POEMA_PERIOD}).`,
    );
  });

  it.each<Locale>(["en", "es", "fr", "de", "it", "zh"])(
    "carries no Portuguese period into the %s footer",
    (locale) => {
      expect(trackRecordLine(translatorFor(locale), locale)).not.toContain(POEMA_PERIOD);
    },
  );

  it("uses a decimal point in English", () => {
    const englishLine = trackRecordLine(translatorFor("en"), "en");
    expect(englishLine).toContain(POEMA_RETURN.replace(",", "."));
    expect(englishLine).toContain(IBOVESPA_RETURN.replace(",", "."));
    expect(englishLine).not.toContain(POEMA_RETURN);
  });
});

describe("the footer and the emails print the same line", () => {
  const locales: Locale[] = ["pt", "en", "es", "fr", "de", "it", "zh"];

  it("covers every locale in every sample", () => {
    for (const sample of trackRecordFixture.samples) {
      expect(Object.keys(sample.lines).sort()).toEqual([...locales].sort());
    }
  });

  for (const sample of trackRecordFixture.samples) {
    it.each(locales)(`writes ${sample.figures.poemaReturn} as the shared fixture says in %s`, (locale) => {
      expect(composeTrackRecordLine(sample.figures, translatorFor(locale), locale)).toBe(
        sample.lines[locale],
      );
    });
  }
});
