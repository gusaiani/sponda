/**
 * The Poema track record, written for the reader's language.
 *
 * branding.ts holds the figures the way Poema publishes them, in Portuguese:
 * "382,73%" and "jan/2017-set/2026". Printed raw, an English reader gets a
 * decimal comma and the word "set" where September should be. These helpers
 * read the Portuguese originals and write them the way each locale expects.
 *
 * A figure that does not parse is returned unchanged, so a typo in
 * branding.ts shows up as an untranslated footer and not as a crashed page.
 * trackRecord.test.ts fails when the published figures stop parsing.
 */
import type { Translator } from "../i18n/dictionaries";
import type { Locale, TranslationKey } from "../i18n/types";
import { IBOVESPA_RETURN, POEMA_PERIOD, POEMA_RETURN } from "./branding";
import { formatNumber } from "./format";

/**
 * "382,73%", "1.234,50%" or "-12,30%": an optional sign, the integer digits
 * with dots only between groups of three, then optional decimal digits.
 * Anchoring the dots to groups of three is what keeps an English-formatted
 * "382.73%" from being read as 38273.
 */
export const PORTUGUESE_RETURN_SHAPE = /^(-?)(\d{1,3}(?:\.\d{3})*)(?:,(\d+))?%$/;

/** "jan/2017-set/2026": start month, start year, end month, end year. */
export const PORTUGUESE_PERIOD_SHAPE = /^([a-z]{3})\/(\d{4})-([a-z]{3})\/(\d{4})$/;

const PORTUGUESE_THOUSANDS_SEPARATOR = /\./g;

const MONTH_KEY_BY_PORTUGUESE_ABBREVIATION: Record<string, TranslationKey> = {
  jan: "charts.month.jan",
  fev: "charts.month.feb",
  mar: "charts.month.mar",
  abr: "charts.month.apr",
  mai: "charts.month.may",
  jun: "charts.month.jun",
  jul: "charts.month.jul",
  ago: "charts.month.aug",
  set: "charts.month.sep",
  out: "charts.month.oct",
  nov: "charts.month.nov",
  dez: "charts.month.dec",
};

/** The three figures of a track-record line, written the Portuguese way. */
export interface PortugueseTrackRecordFigures {
  poemaReturn: string;
  ibovespaReturn: string;
  period: string;
}

/**
 * Rewrite "382,73%" with the locale's decimal and thousands separators.
 *
 * The sign stays the plain hyphen Poema writes, so the footer prints a
 * negative return exactly as the emails do. Only the magnitude goes through
 * formatNumber, which would otherwise turn the hyphen into a dash.
 */
export function localizedReturn(portugueseReturn: string, locale: Locale): string {
  const shape = PORTUGUESE_RETURN_SHAPE.exec(portugueseReturn);
  if (!shape) return portugueseReturn;

  const [, sign, integerDigits, decimalDigits = ""] = shape;
  const wholePart = integerDigits.replace(PORTUGUESE_THOUSANDS_SEPARATOR, "");
  const magnitude = Number(decimalDigits ? `${wholePart}.${decimalDigits}` : wholePart);
  return `${sign}${formatNumber(magnitude, decimalDigits.length, locale)}%`;
}

/** Rewrite "jan/2017-set/2026" with the translator's month names and wording. */
export function localizedPeriod(portuguesePeriod: string, translate: Translator): string {
  const shape = PORTUGUESE_PERIOD_SHAPE.exec(portuguesePeriod);
  if (!shape) return portuguesePeriod;

  const [, startMonth, startYear, endMonth, endYear] = shape;
  const startMonthKey = MONTH_KEY_BY_PORTUGUESE_ABBREVIATION[startMonth];
  const endMonthKey = MONTH_KEY_BY_PORTUGUESE_ABBREVIATION[endMonth];
  if (!startMonthKey || !endMonthKey) return portuguesePeriod;

  return translate("footer.track_record_period", {
    startMonth: translate(startMonthKey),
    startYear,
    endMonth: translate(endMonthKey),
    endYear,
  });
}

/**
 * Poema's cumulative return against the Ibovespa, for any figures.
 * trackRecord.fixture.json holds what each locale must print; the backend
 * checks its emails against the same file.
 */
export function composeTrackRecordLine(
  figures: PortugueseTrackRecordFigures,
  translate: Translator,
  locale: Locale,
): string {
  return translate("footer.cumulative_return", {
    poemaReturn: localizedReturn(figures.poemaReturn, locale),
    ibovespaReturn: localizedReturn(figures.ibovespaReturn, locale),
    period: localizedPeriod(figures.period, translate),
  });
}

/** The footer sentence, with the figures Poema currently publishes. */
export function trackRecordLine(translate: Translator, locale: Locale): string {
  return composeTrackRecordLine(
    { poemaReturn: POEMA_RETURN, ibovespaReturn: IBOVESPA_RETURN, period: POEMA_PERIOD },
    translate,
    locale,
  );
}
