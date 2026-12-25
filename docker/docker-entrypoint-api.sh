#!/bin/sh
set -e

cd /app/packages/db
node dist/run-migrations.js
node dist/seed.js

cd /app/apps/api
exec "$@"