#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
# shellcheck source=wsl-common.sh
source "$(dirname "${BASH_SOURCE[0]}")/wsl-common.sh"

ok=true
check() {
  if command -v "$1" >/dev/null 2>&1; then
    echo "OK  $1 — $($1 --version 2>/dev/null | head -n1 || true)"
  else
    echo "MISSING $1"
    ok=false
  fi
}

echo "Repo: $root"
echo "---"
check node
if command -v pnpm >/dev/null 2>&1; then
  echo "OK  pnpm — $(pnpm -v)"
elif [[ -x "${root}/node_modules/.bin/pnpm" ]]; then
  echo "OK  pnpm — local node_modules/.bin/pnpm"
elif command -v npx >/dev/null 2>&1; then
  echo "OK  pnpm — will use npx pnpm@9.15.0 when needed"
else
  echo "NOTE pnpm — not on PATH (full Docker stack does not need it)"
fi
check docker
if docker compose version >/dev/null 2>&1; then
  echo "OK  docker compose — $(docker compose version)"
else
  echo "MISSING docker compose"
  ok=false
fi

if [[ -f .env ]]; then
  echo "OK  .env present"
else
  echo "NOTE .env missing (copy .env.example)"
fi

echo "---"
if $ok; then
  echo "Ready: ./scripts/wsl-docker-full.sh  OR  ./scripts/wsl-dev-hybrid.sh"
  exit 0
fi
echo "Fix missing tools (see docs/WSL.md)"
exit 1