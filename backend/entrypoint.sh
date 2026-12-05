#!/bin/sh
# Apply migrations, then start gunicorn. Page content is created with `bootstrap_site` (see runbook).
set -eu
python manage.py migrate --noinput
exec gunicorn config.wsgi:application \
  --bind 0.0.0.0:8000 \
  --workers "${GUNICORN_WORKERS:-2}" \
  --access-logfile - \
  --timeout 30
