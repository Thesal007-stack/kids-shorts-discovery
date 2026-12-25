#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
# shellcheck source=wsl-common.sh
source "$(dirname "${BASH_SOURCE[0]}")/wsl-common.sh"

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "Created .env from .env.example"
fi

set -a
# shellcheck source=/dev/null
source .env
set +a

wsl_compose up -d postgres redis minio minio-init
echo "Waiting for Postgres..."
until wsl_compose exec -T postgres pg_isready -U kid_shorts -d kid_shorts >/dev/null 2>&1; do
  sleep 1
done

wsl_pnpm install
wsl_pnpm run db:migrate
wsl_pnpm run db:seed

echo ""
echo "Starting API + web (Ctrl+C to stop). Run worker in another terminal: pnpm run api:worker"
wsl_pnpm run dev