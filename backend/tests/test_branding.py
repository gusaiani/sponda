"""The Poema track record, and its translations.

The performance line and the risk disclaimer are the two claims in Sponda's
email footers that a regulator would read. Every language derives its figures
from the Portuguese originals, so a quarterly refresh edits three constants
and no translation can keep quoting last quarter's return. What this file
guards is the derivation itself: a figure written in a shape it cannot read,
a separator that multiplies the number by a hundred, and a footer on the site
that quotes different figures from the emails.
"""
import json
import re
from pathlib import Path

import pytest

from accounts.branding import (
    IBOVESPA_RETURN,
    POEMA_CALL_TO_ACTION,
    POEMA_DISCLAIMER,
    POEMA_PERFORMANCE_LINE,
    POEMA_PERIOD,
    POEMA_RETURN,
    PORTUGUESE_PERIOD_SHAPE,
    PORTUGUESE_RETURN_SHAPE,
    SUPPORTED_BRANDING_LANGUAGES,
    localized_period,
    localized_return,
    performance_line_for,
    poema_call_to_action,
    poema_disclaimer,
    poema_performance_line,
)
from accounts.models import SUPPORTED_LANGUAGES

REPO_ROOT = Path(__file__).resolve().parents[2]
FRONTEND_BRANDING = REPO_ROOT / "frontend" / "src" / "utils" / "branding.ts"
TRACK_RECORD_FIXTURE = REPO_ROOT / "frontend" / "src" / "utils" / "trackRecord.fixture.json"

SITE_LANGUAGES = list(SUPPORTED_LANGUAGES)
PERIOD_SHAPE_ADVICE = (
    "Write it as mmm/yyyy-mmm/yyyy with Portuguese month abbreviations and a "
    'plain hyphen, for example "jan/2017-set/2026".'
)
RETURN_SHAPE_ADVICE = (
    "Write it the Portuguese way, with a decimal comma and, above 999, dots "
    'between groups of three digits, for example "382,73%" or "1.234,50%".'
)


def _declared_string(typescript_source, name):
    """Read one exported string constant out of TypeScript source.

    Tolerates either quote style, a type annotation and a missing semicolon,
    so reformatting branding.ts does not turn this file red.
    """
    declaration = re.search(
        rf"""export\s+const\s+{name}\s*(?::\s*string\s*)?=\s*(["'])(.*?)\1""",
        typescript_source,
    )
    assert declaration, (
        f"Could not parse a string declaration of {name} out of the frontend "
        "branding file. It may be declared in a form this test does not read."
    )
    return declaration.group(2)


def _frontend_constant(name):
    assert FRONTEND_BRANDING.is_file(), (
        f"{FRONTEND_BRANDING} is missing. The site footer keeps its own copy "
        "of the Poema track record there, and this test compares it with "
        "accounts/branding.py. Point FRONTEND_BRANDING at the file's new home."
    )
    return _declared_string(FRONTEND_BRANDING.read_text(encoding="utf-8"), name)


class TestPublishedFiguresAreReadable:
    """A figure the derivation cannot read would reach every translation raw."""

    @pytest.mark.parametrize(
        ("constant_name", "figure"),
        [("POEMA_RETURN", POEMA_RETURN), ("IBOVESPA_RETURN", IBOVESPA_RETURN)],
    )
    def test_each_return_is_written_the_portuguese_way(self, constant_name, figure):
        assert PORTUGUESE_RETURN_SHAPE.fullmatch(figure), (
            f"{constant_name} is {figure!r}. {RETURN_SHAPE_ADVICE}"
        )

    def test_the_period_is_two_portuguese_months_joined_by_a_hyphen(self):
        assert PORTUGUESE_PERIOD_SHAPE.fullmatch(POEMA_PERIOD), (
            f"POEMA_PERIOD is {POEMA_PERIOD!r}. {PERIOD_SHAPE_ADVICE}"
        )

    def test_every_language_translates_the_period(self):
        for language in SITE_LANGUAGES:
            if language == "pt":
                continue
            assert localized_period(POEMA_PERIOD, language) != POEMA_PERIOD, (
                f"The {language} edition prints the Portuguese period raw. "
                f"POEMA_PERIOD is {POEMA_PERIOD!r}. {PERIOD_SHAPE_ADVICE}"
            )

    @pytest.mark.parametrize(
        "malformed_period",
        [
            "jan/2017 a set/2026",
            "jan/2017 set/2026",
            "jan/2017\u2013set/2026",
            "jan/2017\u2014set/2026",
            "jan/2017\u2212set/2026",
            "jan/2017-set/20266",
            "Jan/2017-Set/2026",
            "jan/2017-xyz/2026",
        ],
    )
    def test_a_malformed_period_is_rejected(self, malformed_period):
        assert localized_period(malformed_period, "en") == malformed_period

    @pytest.mark.parametrize(
        "malformed_return",
        ["382.73%", "38.27,3%", "382,73", "n/d", "1234.50%"],
    )
    def test_a_malformed_return_is_rejected(self, malformed_return):
        assert not PORTUGUESE_RETURN_SHAPE.fullmatch(malformed_return)
        assert localized_return(malformed_return, "en") == malformed_return


class TestLocalizedReturn:
    @pytest.mark.parametrize(
        ("language", "expected"),
        [
            ("pt", "382,73%"),
            ("en", "382.73%"),
            ("es", "382,73%"),
            ("fr", "382,73%"),
            ("de", "382,73%"),
            ("it", "382,73%"),
            ("zh", "382.73%"),
        ],
    )
    def test_writes_the_decimal_separator_the_reader_expects(self, language, expected):
        assert localized_return("382,73%", language) == expected

    def test_keeps_a_trailing_zero(self):
        assert localized_return("209,40%", "en") == "209.40%"

    def test_keeps_a_whole_number_whole(self):
        assert localized_return("10%", "en") == "10%"

    @pytest.mark.parametrize(
        ("language", "expected"),
        [
            ("pt", "1.234,50%"),
            ("en", "1,234.50%"),
            ("de", "1.234,50%"),
            ("fr", "1\u202f234,50%"),
            ("es", "1234,50%"),
            ("it", "1234,50%"),
        ],
    )
    def test_regroups_the_thousands(self, language, expected):
        assert localized_return("1.234,50%", language) == expected

    def test_an_english_formatted_return_is_not_read_as_thousands(self):
        assert localized_return("382.73%", "en") == "382.73%"

    def test_keeps_the_sign_of_a_negative_return(self):
        assert localized_return("-12,30%", "en") == "-12.30%"
        assert localized_return("-12,30%", "pt") == "-12,30%"


class TestLocalizedPeriod:
    @pytest.mark.parametrize(
        ("language", "expected"),
        [
            ("pt", "jan/2017-set/2026"),
            ("en", "Jan 2017 to Sep 2026"),
            ("es", "ene 2017 a sep 2026"),
            ("fr", "janv 2017 à sept 2026"),
            ("de", "Jan 2017 bis Sep 2026"),
            ("it", "da gen 2017 a set 2026"),
            ("zh", "2017年1月至2026年9月"),
        ],
    )
    def test_names_the_months_in_each_language(self, language, expected):
        assert localized_period("jan/2017-set/2026", language) == expected


class TestEveryLanguageQuotesTheSameFigures:
    @pytest.mark.parametrize("language", SITE_LANGUAGES)
    def test_the_line_carries_both_returns_and_the_period(self, language):
        line = poema_performance_line(language)
        assert localized_return(POEMA_RETURN, language) in line
        assert localized_return(IBOVESPA_RETURN, language) in line
        assert localized_period(POEMA_PERIOD, language) in line

    @pytest.mark.parametrize("language", [code for code in SITE_LANGUAGES if code != "pt"])
    def test_no_translation_carries_the_portuguese_period(self, language):
        assert POEMA_PERIOD not in poema_performance_line(language)

    def test_portuguese_is_the_original(self):
        assert POEMA_PERFORMANCE_LINE == (
            f"Retorno acumulado da Poema: {POEMA_RETURN} vs Ibovespa: "
            f"{IBOVESPA_RETURN} ({POEMA_PERIOD})."
        )
        assert poema_performance_line("pt") == POEMA_PERFORMANCE_LINE

    def test_english_uses_a_decimal_point(self):
        line = poema_performance_line("en")
        assert line.startswith("Poema cumulative return: ")
        assert POEMA_RETURN not in line


def _track_record_samples():
    assert TRACK_RECORD_FIXTURE.is_file(), (
        f"{TRACK_RECORD_FIXTURE} is missing. It holds the line every language "
        "must print, shared with the frontend's trackRecord.test.ts."
    )
    fixture = json.loads(TRACK_RECORD_FIXTURE.read_text(encoding="utf-8"))
    return [
        pytest.param(
            sample["figures"], language, line,
            id=f"{sample['figures']['poemaReturn']}-{language}",
        )
        for sample in fixture["samples"]
        for language, line in sample["lines"].items()
    ]


class TestEmailsPrintWhatTheFooterPrints:
    """The footer localizes in TypeScript, the emails in Python.

    Both are checked against one fixture, so a month name, a separator or a
    sign that changes on one side and not the other fails the build.
    """

    @pytest.mark.parametrize(("figures", "language", "expected_line"), _track_record_samples())
    def test_the_email_line_matches_the_shared_fixture(self, figures, language, expected_line):
        assert performance_line_for(
            language,
            poema_return=figures["poemaReturn"],
            ibovespa_return=figures["ibovespaReturn"],
            period=figures["period"],
        ) == expected_line

    def test_the_fixture_covers_every_site_language(self):
        fixture = json.loads(TRACK_RECORD_FIXTURE.read_text(encoding="utf-8"))
        for sample in fixture["samples"]:
            assert set(sample["lines"]) == set(SUPPORTED_LANGUAGES)


class TestFrontendQuotesTheSameTrackRecord:
    """The site footer keeps its own copy of the figures in branding.ts.

    Nothing imports one from the other, so a refresh that touches only the
    backend leaves the footer on last quarter's return while the emails quote
    this quarter's.
    """

    @pytest.mark.parametrize(
        ("constant_name", "backend_value"),
        [
            ("POEMA_RETURN", POEMA_RETURN),
            ("IBOVESPA_RETURN", IBOVESPA_RETURN),
            ("POEMA_PERIOD", POEMA_PERIOD),
        ],
    )
    def test_the_footer_matches_the_emails(self, constant_name, backend_value):
        assert _frontend_constant(constant_name) == backend_value

    @pytest.mark.parametrize(
        "declaration",
        [
            'export const POEMA_RETURN = "382,73%";',
            "export const POEMA_RETURN = '382,73%';",
            'export const POEMA_RETURN = "382,73%"',
            'export const POEMA_RETURN: string = "382,73%";',
            'export const POEMA_RETURN =\n  "382,73%";',
        ],
    )
    def test_a_reformatted_declaration_is_still_read(self, declaration):
        assert _declared_string(declaration, "POEMA_RETURN") == "382,73%"

    def test_a_missing_declaration_is_reported_as_unparseable(self):
        with pytest.raises(AssertionError, match="Could not parse"):
            _declared_string("export const OTHER = 1;", "POEMA_RETURN")


class TestLanguageSelection:
    def test_every_site_language_has_an_edition(self):
        assert set(SUPPORTED_BRANDING_LANGUAGES) == set(SITE_LANGUAGES)

    def test_portuguese_is_unchanged(self):
        assert poema_disclaimer("pt") == POEMA_DISCLAIMER
        assert poema_call_to_action("pt") == POEMA_CALL_TO_ACTION

    @pytest.mark.parametrize(
        ("language", "disclaimer", "call_to_action"),
        [
            ("en", "Past performance does not guarantee future results.",
             "We seek partners with a long-term vision."),
            ("es", "Resultados pasados no garantizan resultados futuros.",
             "Buscamos socios con visión de largo plazo."),
            ("fr", "Les résultats passés ne garantissent pas les rendements futurs.",
             "Nous recherchons des partenaires avec une vision à long terme."),
            ("de", "Vergangene Ergebnisse garantieren keine zukünftigen Renditen.",
             "Wir suchen Partner mit langfristiger Vision."),
            ("it", "I risultati passati non garantiscono rendimenti futuri.",
             "Cerchiamo partner con una visione di lungo termine."),
            ("zh", "过往业绩不保证未来收益。",
             "我们寻求具有长期视野的合作伙伴。"),
        ],
    )
    def test_each_language_reads_its_own_disclaimer(self, language, disclaimer, call_to_action):
        assert poema_disclaimer(language) == disclaimer
        assert poema_call_to_action(language) == call_to_action

    @pytest.mark.parametrize("language", ["ja", "", None])
    def test_an_unknown_language_falls_back_to_portuguese(self, language):
        assert poema_performance_line(language) == POEMA_PERFORMANCE_LINE
        assert poema_disclaimer(language) == POEMA_DISCLAIMER
        assert poema_call_to_action(language) == POEMA_CALL_TO_ACTION
