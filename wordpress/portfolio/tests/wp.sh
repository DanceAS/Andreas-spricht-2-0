#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
docker compose --env-file work/portfolio-wp/.env -f wordpress/portfolio/tests/compose.yml run --rm -T cli wp "$@"
