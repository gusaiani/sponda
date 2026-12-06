"""The Poema track record quoted in Sponda's emails: the welcome email and
the MCP announcement.

The figures are written once, in Portuguese, the way Poema publishes them on
poe.ma. Every other language derives its edition from them: the decimal and
thousands separators, the month names and the wording of the period. So a
quarterly refresh edits three constants, and no translation can keep quoting
last quarter's return.

A risk disclaimer nobody can read is not a disclaimer, so every language the
site speaks has its own. The wording matches the site footer's translations
(the footer.* keys in frontend/src/i18n/locales), except English, which keeps
the sentence the MCP announcement has always carried.

The site footer does not read this module. It keeps its own copy of the
figures in frontend/src/utils/branding.ts and localizes them in trackRecord.ts,
so a refresh has to edit both files. tests/test_branding.py fails when the two
copies disagree, and when a figure is written in a shape the derivation
cannot read.

Write the returns with a decimal comma and, above 999, dots between groups of
three digits ("382,73%", "1.234,50%"). Write the period as mmm/yyyy-mmm/yyyy
with Portuguese month abbreviations and a plain hyphen ("jan/2017-set/2026").
"""
import re

DEFAULT_BRANDING_LANGUAGE = "pt"

POEMA_RETURN = "382,73%"
IBOVESPA_RETURN = "209,40%"
POEMA_PERIOD = "jan/2017-set/2026"

# An optional sign, integer digits with dots only between groups of three,
# then optional decimal digits. Anchoring the dots to groups of three keeps an
# English-formatted "382.73%" from being read as 38273.
PORTUGUESE_RETURN_SHAPE = re.compile(r"(-?)(\d{1,3}(?:\.\d{3})*)(?:,(\d+))?%")
PORTUGUESE_PERIOD_SHAPE = re.compile(r"([a-z]{3})/(\d{4})-([a-z]{3})/(\d{4})")

PORTUGUESE_MONTHS = (
    "jan", "fev", "mar", "abr", "mai", "jun",
    "jul", "ago", "set", "out", "nov", "dez",
)

# Thousands separator, then decimal separator, as each language writes them.
NUMBER_SEPARATORS_BY_LANGUAGE = {
    "pt": (".", ","),
    "en": (",", "."),
    "es": (".", ","),
    "fr": (" ", ","),
    "de": (".", ","),
    "it": (".", ","),
    "zh": (",", "."),
}

# The same abbreviations the site uses on its charts (charts.month.*).
MONTHS_BY_LANGUAGE = {
    "pt": PORTUGUESE_MONTHS,
    "en": ("Jan", "Feb", "Mar", "Apr", "May", "Jun",
           "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"),
    "es": ("ene", "feb", "mar", "abr", "may", "jun",
           "jul", "ago", "sep", "oct", "nov", "dic"),
    "fr": ("janv", "févr", "mars", "avr", "mai", "juin",
           "juil", "août", "sept", "oct", "nov", "déc"),
    "de": ("Jan", "Feb", "Mär", "Apr", "Mai", "Jun",
           "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"),
    "it": ("gen", "feb", "mar", "apr", "mag", "giu",
           "lug", "ago", "set", "ott", "nov", "dic"),
    "zh": tuple(f"{month_number}月" for month_number in range(1, 13)),
}

PERIOD_WORDING_BY_LANGUAGE = {
    "pt": "{start_month}/{start_year}-{end_month}/{end_year}",
    "en": "{start_month} {start_year} to {end_month} {end_year}",
    "es": "{start_month} {start_year} a {end_month} {end_year}",
    "fr": "{start_month} {start_year} à {end_month} {end_year}",
    "de": "{start_month} {start_year} bis {end_month} {end_year}",
    "it": "da {start_month} {start_year} a {end_month} {end_year}",
    "zh": "{start_year}年{start_month}至{end_year}年{end_month}",
}

PERFORMANCE_LINE_WORDING_BY_LANGUAGE = {
    "pt": "Retorno acumulado da Poema: {poema_return} vs Ibovespa: {ibovespa_return} ({period}).",
    "en": "Poema cumulative return: {poema_return} vs Ibovespa: {ibovespa_return} ({period}).",
    "es": "Retorno acumulado de Poema: {poema_return} vs Ibovespa: {ibovespa_return} ({period}).",
    "fr": "Rendement cumulé Poema : {poema_return} vs Ibovespa : {ibovespa_return} ({period}).",
    "de": "Kumulative Rendite von Poema: {poema_return} vs. Ibovespa: {ibovespa_return} ({period}).",
    "it": "Rendimento cumulativo Poema: {poema_return} vs Ibovespa: {ibovespa_return} ({period}).",
    "zh": "Poema 累计回报：{poema_return}，Ibovespa：{ibovespa_return}（{period}）。",
}

DISCLAIMER_BY_LANGUAGE = {
    "pt": "Resultados passados não garantem resultados futuros.",
    "en": "Past performance does not guarantee future results.",
    "es": "Resultados pasados no garantizan resultados futuros.",
    "fr": "Les résultats passés ne garantissent pas les rendements futurs.",
    "de": "Vergangene Ergebnisse garantieren keine zukünftigen Renditen.",
    "it": "I risultati passati non garantiscono rendimenti futuri.",
    "zh": "过往业绩不保证未来收益。",
}

CTA_BY_LANGUAGE = {
    "pt": "Procuramos parceiros com visão de longo prazo.",
    "en": "We seek partners with a long-term vision.",
    "es": "Buscamos socios con visión de largo plazo.",
    "fr": "Nous recherchons des partenaires avec une vision à long terme.",
    "de": "Wir suchen Partner mit langfristiger Vision.",
    "it": "Cerchiamo partner con una visione di lungo termine.",
    "zh": "我们寻求具有长期视野的合作伙伴。",
}

SUPPORTED_BRANDING_LANGUAGES = tuple(PERFORMANCE_LINE_WORDING_BY_LANGUAGE)


def _supported(language):
    if language in SUPPORTED_BRANDING_LANGUAGES:
        return language
    return DEFAULT_BRANDING_LANGUAGE


def localized_return(portuguese_return, language):
    """Rewrite "382,73%" with the language's decimal and thousands separators.

    A figure that does not parse comes back unchanged, so a typo shows up as
    an untranslated figure and not as an email that fails to send. The tests
    fail when the published figures stop parsing.
    """
    shape = PORTUGUESE_RETURN_SHAPE.fullmatch(portuguese_return)
    if not shape:
        return portuguese_return

    sign, integer_digits, decimal_digits = shape.groups()
    thousands_separator, decimal_separator = NUMBER_SEPARATORS_BY_LANGUAGE[_supported(language)]
    whole_part = f"{int(integer_digits.replace('.', '')):,}".replace(",", thousands_separator)
    fraction = f"{decimal_separator}{decimal_digits}" if decimal_digits else ""
    return f"{sign}{whole_part}{fraction}%"


def localized_period(portuguese_period, language):
    """Rewrite "jan/2017-set/2026" with the language's month names and wording."""
    shape = PORTUGUESE_PERIOD_SHAPE.fullmatch(portuguese_period)
    if not shape:
        return portuguese_period

    start_month, start_year, end_month, end_year = shape.groups()
    if start_month not in PORTUGUESE_MONTHS or end_month not in PORTUGUESE_MONTHS:
        return portuguese_period

    language = _supported(language)
    months = MONTHS_BY_LANGUAGE[language]
    return PERIOD_WORDING_BY_LANGUAGE[language].format(
        start_month=months[PORTUGUESE_MONTHS.index(start_month)],
        start_year=start_year,
        end_month=months[PORTUGUESE_MONTHS.index(end_month)],
        end_year=end_year,
    )


def poema_performance_line(language):
    """Return the track-record line, falling back to Portuguese."""
    language = _supported(language)
    return PERFORMANCE_LINE_WORDING_BY_LANGUAGE[language].format(
        poema_return=localized_return(POEMA_RETURN, language),
        ibovespa_return=localized_return(IBOVESPA_RETURN, language),
        period=localized_period(POEMA_PERIOD, language),
    )


def poema_disclaimer(language):
    """Return the risk disclaimer, falling back to Portuguese."""
    return DISCLAIMER_BY_LANGUAGE[_supported(language)]


def poema_cta(language):
    """Return the invitation to prospective partners, falling back to Portuguese."""
    return CTA_BY_LANGUAGE[_supported(language)]


POEMA_PERFORMANCE_LINE = poema_performance_line(DEFAULT_BRANDING_LANGUAGE)
POEMA_DISCLAIMER = poema_disclaimer(DEFAULT_BRANDING_LANGUAGE)
POEMA_CTA = poema_cta(DEFAULT_BRANDING_LANGUAGE)
