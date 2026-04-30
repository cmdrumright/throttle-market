#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
API_DIR="$SCRIPT_DIR/throttle-market-api"
CLIENT_DIR="$SCRIPT_DIR/throttle-market-client"

# Detect available terminal emulator
if command -v kitty &>/dev/null; then
    TERM_CMD="kitty --"
elif command -v alacritty &>/dev/null; then
    TERM_CMD="alacritty -e"
elif command -v xterm &>/dev/null; then
    TERM_CMD="xterm -e"
else
    echo "Error: no supported terminal emulator found (kitty, alacritty, xterm)" >&2
    exit 1
fi

echo "Launching API and client in new terminal windows..."

# API — activate venv and run Django dev server
$TERM_CMD bash -c "
    cd '$API_DIR'
    source .venv/bin/activate
    echo '=== throttle-market-api ==='
    python manage.py runserver
    exec bash
" &

# Client — run Next.js dev server
$TERM_CMD bash -c "
    cd '$CLIENT_DIR'
    echo '=== throttle-market-client ==='
    npm run dev
    exec bash
" &

echo "Done. Both windows launched."
