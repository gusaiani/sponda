"""Schema + data migration adding lifetime counters.

Creates ``LifetimeCounter`` and starts the indicator-alert tally from history
instead of zero. Alerts are deleted when they fire and when their owner
removes them, so the alerts table cannot say how many were ever created. What
survives is the id sequence, which has handed out one id per alert since the
table was created.
"""
from django.db import migrations, models

INDICATOR_ALERTS_CREATED = "indicator_alerts_created"
ALERT_TABLE = "accounts_indicatoralert"
ALERT_ID_COLUMN = "id"
POSTGRESQL = "postgresql"


def alert_ids_issued(database_connection):
    """Return how many alert ids the database has handed out so far.

    Zero when the sequence has never been used, and zero on a database that
    is not PostgreSQL, where the caller falls back to counting rows.
    """
    if database_connection.vendor != POSTGRESQL:
        return 0
    with database_connection.cursor() as cursor:
        cursor.execute(
            "SELECT pg_get_serial_sequence(%s, %s)", [ALERT_TABLE, ALERT_ID_COLUMN],
        )
        (sequence_name,) = cursor.fetchone()
        if sequence_name is None:
            return 0
        # pg_get_serial_sequence returns the name already schema-qualified
        # and quoted, and identifiers cannot be bound as query parameters.
        cursor.execute(f"SELECT last_value, is_called FROM {sequence_name}")
        last_value, is_called = cursor.fetchone()
    return last_value if is_called else 0


def estimate_alerts_created(alert_ids_issued, surviving_alerts, fired_alerts):
    """Return the best available count of alerts created so far.

    The issued id count is exact. Alerts still pending plus alerts that fired
    (each left a notification behind) is a floor that misses alerts deleted
    by their owner, used when there is no sequence to read.
    """
    return max(alert_ids_issued, surviving_alerts + fired_alerts)


def backfill_alerts_created(apps, schema_editor):
    indicator_alert_model = apps.get_model("accounts", "IndicatorAlert")
    alert_notification_model = apps.get_model("accounts", "AlertNotification")
    lifetime_counter_model = apps.get_model("accounts", "LifetimeCounter")

    alerts_created = estimate_alerts_created(
        alert_ids_issued=alert_ids_issued(schema_editor.connection),
        surviving_alerts=indicator_alert_model.objects.count(),
        fired_alerts=alert_notification_model.objects.count(),
    )
    lifetime_counter_model.objects.update_or_create(
        name=INDICATOR_ALERTS_CREATED, defaults={"value": alerts_created},
    )


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0015_social_profile_fields"),
    ]

    operations = [
        migrations.CreateModel(
            name="LifetimeCounter",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("name", models.CharField(max_length=64, unique=True)),
                ("value", models.PositiveBigIntegerField(default=0)),
            ],
        ),
        migrations.RunPython(backfill_alerts_created, migrations.RunPython.noop),
    ]
