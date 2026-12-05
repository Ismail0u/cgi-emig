"""Dates decided by the Bureau exécutif (register decisions of 18 Nov. 2026)."""

import datetime as dt
import zoneinfo

NIAMEY = zoneinfo.ZoneInfo("Africa/Niamey")
SUMMARY = "Date retenue par le Bureau exécutif ; heure et lieu à préciser."

# (slug, title, event type, day)
EVENTS = (
    ("ouverture-lerm", "Ouverture du LERM AZIMUT-CGI", "OTHER", dt.date(2027, 1, 29)),
    ("challenge-innovation", "Challenge Innovation EMIG", "CHALLENGE", dt.date(2027, 5, 19)),
)


def start_of(day: dt.date) -> dt.datetime:
    return dt.datetime.combine(day, dt.time(0, 0), tzinfo=NIAMEY)
