#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo "--- Wiping database ---"
rm -f db.sqlite3

echo "--- Running migrations ---"
python manage.py migrate

echo "--- Seeding data ---"
python manage.py seed_data
