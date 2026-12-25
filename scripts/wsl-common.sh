# shellcheck shell=bash
# Sourced by scripts/wsl-*.sh — resolves pnpm when not on PATH.

# Run pnpm with repo-pinned 9.15.0 if needed.
wsl_pnpm() {
  local root
  root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
  if command -v pnpm >/dev/null 2>&1; then
    pnpm "$@"
    return
  fi
  if [[ -x "${root}/node_modules/.bin/pnpm" ]]; then
    "${root}/node_modules/.bin/pnpm" "$@"
    return
  fi
  if ! command -v npx >/dev/null 2>&1; then
    echo "pnpm not found. Install Node/npm, then either:" >&2
    echo "  sudo corepack enable && corepack prepare pnpm@9.15.0 --activate" >&2
    echo "  npm run install:deps   # from repo root" >&2
    exit 127
  fi
  npx --yes pnpm@9.15.0 "$@"
}

wsl_compose() {
  docker compose -f docker/docker-compose.yml "$@"
}