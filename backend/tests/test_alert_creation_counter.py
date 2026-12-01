"""Tests the lifetime tally of indicator alerts.

Alerts are one-shot: the checker deletes an alert when it fires, and users
delete their own. The alerts table therefore only holds what is still pending,
so "how many alerts were ever created" has to be counted as they are created.
"""
from decimal import Decimal
from importlib import import_module

import pytest
from django.db import IntegrityError, connection, transaction
from django.test import Client

from accounts.models import AlertNotification, IndicatorAlert, LifetimeCounter, User
from accounts.tasks import check_indicator_alerts
from quotes.models import IndicatorSnapshot

BACKFILL_MIGRATION = "0016_lifetime_counter"


@pytest.fixture
def user(db):
    return User.objects.create_user(
        email="analyst@example.com", username="analyst", password="secretpw",
    )


def create_alert(user, ticker="PETR4", indicator="pe10", comparison="lte"):
    return IndicatorAlert.objects.create(
        user=user, ticker=ticker, indicator=indicator,
        comparison=comparison, threshold=Decimal("10"),
    )


def alerts_created():
    return LifetimeCounter.value_of(LifetimeCounter.INDICATOR_ALERTS_CREATED)


@pytest.mark.django_db
class TestLifetimeCounter:
    def test_a_counter_nobody_incremented_reads_zero(self):
        assert LifetimeCounter.value_of("never_incremented") == 0

    def test_each_increment_adds_one(self):
        LifetimeCounter.increment("example")
        LifetimeCounter.increment("example")

        assert LifetimeCounter.value_of("example") == 2

    def test_counters_are_independent(self):
        LifetimeCounter.increment("first")

        assert LifetimeCounter.value_of("second") == 0


@pytest.mark.django_db
class TestAlertCreationIsCounted:
    def test_creating_an_alert_counts_it(self, user):
        create_alert(user, ticker="PETR4")
        create_alert(user, ticker="VALE3")

        assert alerts_created() == 2

    def test_creating_an_alert_through_the_api_counts_it(self, user):
        client = Client()
        client.force_login(user)

        response = client.post(
            "/api/auth/alerts/",
            {"ticker": "PETR4", "indicator": "pe10", "comparison": "lte", "threshold": "10"},
            content_type="application/json",
        )

        assert response.status_code == 201
        assert alerts_created() == 1

    def test_editing_an_alert_does_not_count_it_again(self, user):
        alert = create_alert(user)

        alert.active = False
        alert.save()

        assert alerts_created() == 1

    def test_deleting_an_alert_keeps_it_in_the_tally(self, user):
        create_alert(user).delete()

        assert IndicatorAlert.objects.count() == 0
        assert alerts_created() == 1

    def test_an_alert_that_fired_and_was_removed_stays_in_the_tally(self, user):
        IndicatorSnapshot.objects.create(ticker="PETR4", pe10=Decimal("6.5"))
        create_alert(user, ticker="PETR4", indicator="pe10", comparison="lte")

        check_indicator_alerts()

        assert IndicatorAlert.objects.count() == 0
        assert alerts_created() == 1

    def test_a_rejected_duplicate_is_not_counted(self, user):
        create_alert(user)

        with pytest.raises(IntegrityError), transaction.atomic():
            create_alert(user)

        assert alerts_created() == 1


def load_backfill_migration():
    return import_module(f"accounts.migrations.{BACKFILL_MIGRATION}")


def run_backfill():
    """Apply just this migration's data function against the current schema.

    The function takes the schema editor only for its connection, so a stand-in
    carrying the live connection is enough. A real schema editor outside its
    context manager leaves connection state behind that other tests trip over.
    """
    from django.apps.registry import apps as global_apps

    class SchemaEditorStandIn:
        pass

    schema_editor = SchemaEditorStandIn()
    schema_editor.connection = connection
    load_backfill_migration().backfill_alerts_created(global_apps, schema_editor)


@pytest.mark.django_db
class TestBackfillOfAlertsCreatedBeforeTheCounter:
    """The counter starts from history, not from zero.

    The alert id sequence is the only surviving record of alerts that were
    created and later deleted by their owner, so the backfill reads it.
    """

    def test_issued_alert_ids_include_alerts_that_no_longer_exist(self, user):
        migration = load_backfill_migration()
        issued_before = migration.alert_ids_issued(connection)

        create_alert(user, ticker="PETR4").delete()
        create_alert(user, ticker="VALE3")

        assert migration.alert_ids_issued(connection) == issued_before + 2

    def test_backfill_sets_the_counter_to_every_alert_id_ever_issued(self, user):
        create_alert(user, ticker="PETR4").delete()
        create_alert(user, ticker="VALE3")
        LifetimeCounter.objects.all().delete()

        run_backfill()

        issued = load_backfill_migration().alert_ids_issued(connection)
        assert issued >= 2
        assert alerts_created() == issued

    def test_estimate_prefers_the_issued_id_count(self):
        estimate = load_backfill_migration().estimate_alerts_created(
            alert_ids_issued=20, surviving_alerts=7, fired_alerts=10,
        )

        assert estimate == 20

    def test_estimate_falls_back_to_alerts_that_left_a_trace(self):
        """With no sequence to read, pending alerts plus fired ones is the
        floor: every fired alert left a notification behind."""
        estimate = load_backfill_migration().estimate_alerts_created(
            alert_ids_issued=0, surviving_alerts=7, fired_alerts=10,
        )

        assert estimate == 17

    def test_backfill_counts_fired_alerts_when_the_sequence_says_less(self, user, monkeypatch):
        migration = load_backfill_migration()
        monkeypatch.setattr(migration, "alert_ids_issued", lambda database_connection: 0)
        create_alert(user, ticker="PETR4")
        AlertNotification.objects.create(
            user=user, ticker="VALE3", indicator="pe10",
            comparison="lte", threshold=Decimal("8"),
        )
        LifetimeCounter.objects.all().delete()

        run_backfill()

        assert alerts_created() == 2
