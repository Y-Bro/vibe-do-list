#!/usr/bin/env bash
#
# run.sh — boot the whole vibe-do-list app (backend + frontend) for local dev.
#
#   ./run.sh            start both dev servers (installs deps on first run)
#   ./run.sh --build    build the frontend for production and preview it
#   ./run.sh --install  (re)install dependencies for both apps, then exit
#
# Backend  -> http://localhost:8787   (Hono + better-sqlite3)
# Frontend -> http://localhost:5173   (Vite dev server)
#
# Ctrl-C stops both.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"
BACKEND_URL="http://localhost:8787"
FRONTEND_URL="http://localhost:5173"

c_reset=$'\033[0m'; c_be=$'\033[36m'; c_fe=$'\033[35m'; c_ok=$'\033[32m'; c_err=$'\033[31m'

log()  { printf '%s[run]%s %s\n' "$c_ok" "$c_reset" "$*"; }
die()  { printf '%s[run] %s%s\n' "$c_err" "$*" "$c_reset" >&2; exit 1; }

command -v node >/dev/null 2>&1 || die "node is not installed."
command -v npm  >/dev/null 2>&1 || die "npm is not installed."

ensure_deps() {
  local dir="$1" name="$2"
  if [ ! -d "$dir/node_modules" ]; then
    log "Installing $name dependencies..."
    ( cd "$dir" && npm install )
  fi
}

install_only() {
  ( cd "$BACKEND"  && npm install )
  ( cd "$FRONTEND" && npm install )
  log "Dependencies installed for backend and frontend."
}

# --- modes -------------------------------------------------------------------
MODE="dev"
case "${1:-}" in
  --install) install_only; exit 0 ;;
  --build)   MODE="build" ;;
  "")        MODE="dev" ;;
  *)         die "Unknown option: $1 (use --build or --install)" ;;
esac

# --- production build + preview ----------------------------------------------
if [ "$MODE" = "build" ]; then
  ensure_deps "$BACKEND" "backend"
  ensure_deps "$FRONTEND" "frontend"
  log "Building frontend..."
  ( cd "$FRONTEND" && npm run build )
  log "Starting backend (production) + frontend preview..."
  ( cd "$BACKEND" && npm start ) &
  BE_PID=$!
  ( cd "$FRONTEND" && npm run preview ) &
  FE_PID=$!
  trap 'log "Shutting down..."; kill "$BE_PID" "$FE_PID" 2>/dev/null || true' INT TERM
  wait
  exit 0
fi

# --- dev mode ----------------------------------------------------------------
ensure_deps "$BACKEND" "backend"
ensure_deps "$FRONTEND" "frontend"

BE_PID=""; FE_PID=""
cleanup() {
  log "Shutting down..."
  [ -n "$FE_PID" ] && kill "$FE_PID" 2>/dev/null || true
  [ -n "$BE_PID" ] && kill "$BE_PID" 2>/dev/null || true
  wait 2>/dev/null || true
}
trap cleanup INT TERM EXIT

# Start backend, prefix its output.
log "Starting backend  -> $BACKEND_URL"
( cd "$BACKEND" && npm run dev 2>&1 | sed "s/^/${c_be}[backend]${c_reset} /" ) &
BE_PID=$!

# Wait for the backend to answer before starting the frontend.
log "Waiting for backend to be ready..."
for i in $(seq 1 30); do
  if curl -sf -o /dev/null "$BACKEND_URL/todos" 2>/dev/null \
     || curl -s -o /dev/null -w '%{http_code}' "$BACKEND_URL/todos" 2>/dev/null | grep -qE '^[0-9]'; then
    log "Backend is up."
    break
  fi
  if ! kill -0 "$BE_PID" 2>/dev/null; then die "Backend exited before becoming ready."; fi
  sleep 1
  [ "$i" -eq 30 ] && log "Backend slow to respond; starting frontend anyway."
done

log "Starting frontend -> $FRONTEND_URL"
( cd "$FRONTEND" && npm run dev 2>&1 | sed "s/^/${c_fe}[frontend]${c_reset} /" ) &
FE_PID=$!

log "App running. Open ${FRONTEND_URL}  (Ctrl-C to stop)"
# Poll both PIDs (portable; macOS bash 3.2 lacks `wait -n`). Exit if either dies.
while kill -0 "$BE_PID" 2>/dev/null && kill -0 "$FE_PID" 2>/dev/null; do
  sleep 1
done
log "A server stopped; shutting the other down."
