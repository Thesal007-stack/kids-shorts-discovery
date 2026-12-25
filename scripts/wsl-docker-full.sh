#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
# shellcheck source=wsl-common.sh
source "$(dirname "${BASH_SOURCE[0]}")/wsl-common.sh"

if [[ ! -f pnpm-lock.yaml ]]; then
  echo "Not in repo root: $root" >&2
  exit 1
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "docker not found — enable WSL integration in Docker Desktop (see docs/WSL.md)" >&2
  exit 1
fi

COMPOSE_FILES=(-f docker/docker-compose.yml)
MINIO_TAG="quay.io/minio/minio:RELEASE.2024-12-18T13-15-44Z"
if ! docker pull "$MINIO_TAG" >/dev/null 2>&1; then
  echo "Note: quay.io MinIO pull failed — using Docker Hub fallback (elestio/minio)."
  echo "      See docs/WSL.md if both registries fail."
  COMPOSE_FILES+=(-f docker/docker-compose.minio-fallback.yml)
fi

wsl_compose "${COMPOSE_FILES[@]}" up -d --build

echo ""
echo "Web:        http://localhost:4201"
echo "API health: http://localhost:5000/api/v1/health"
echo "MinIO UI:   http://localhost:9001  (minio / minio12345)"
echo "Logs:       docker compose -f docker/docker-compose.yml logs -f api worker web"