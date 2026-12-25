#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
# shellcheck source=wsl-common.sh
source "$(dirname "${BASH_SOURCE[0]}")/wsl-common.sh"

wsl_compose up -d postgres redis minio minio-init
echo "Postgres localhost:5432, Redis localhost:6379, MinIO localhost:9000"