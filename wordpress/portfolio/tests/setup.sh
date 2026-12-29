#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
python3 scripts/build_portfolio_update.py
mkdir -p work/portfolio-wp
python3 - <<'PY'
from pathlib import Path
import secrets
p=Path('work/portfolio-wp/.env')
if not p.exists():
 p.write_text('WP_ADMIN_USER=portfolio_test\n'+''.join(k+'='+secrets.token_hex(20)+'\n' for k in ['WP_DB_PASSWORD','WP_DB_ROOT_PASSWORD','WP_ADMIN_PASSWORD']))
 p.chmod(0o600)
PY
# Grant the container access only to public project inputs, never the private .env.
chmod a+rx . wordpress wordpress/updates wordpress/updates/issue-20
chmod a+r wordpress/updates/issue-20/andreas-spricht-bordeaux-0.3.1.zip wordpress/uploads.ini
chmod -R a+rX wordpress/content wordpress/theme wordpress/portfolio bordeaux/assets
compose=(docker compose --env-file work/portfolio-wp/.env -f wordpress/portfolio/tests/compose.yml)
"${compose[@]}" up -d --wait wordpress
"${compose[@]}" run --rm -T cli sh -c 'wp core is-installed || wp core install --url=http://127.0.0.1:8890 --title="Portfolio Integrationstest" --admin_user="$WP_ADMIN_USER" --admin_password="$WP_ADMIN_PASSWORD" --admin_email=test@example.invalid --skip-email'
if ! wordpress/portfolio/tests/wp.sh theme is-installed andreas-spricht-bordeaux; then
 wordpress/portfolio/tests/wp.sh theme install /repo/wordpress/updates/issue-20/andreas-spricht-bordeaux-0.3.1.zip --activate
else
 wordpress/portfolio/tests/wp.sh theme activate andreas-spricht-bordeaux
fi
wordpress/portfolio/tests/wp.sh eval-file /prototype/seed.php
wordpress/portfolio/tests/wp.sh eval-file /prototype/seed-phase2.php
wordpress/portfolio/tests/wp.sh eval-file /prototype/migrate-shared-parts.php plan > work/portfolio-wp/shared-plan.json
python3 - <<'PY'
import json,subprocess
p=json.load(open('work/portfolio-wp/shared-plan.json'))
if not p.get('already_migrated'):subprocess.run(['wordpress/portfolio/tests/wp.sh','eval-file','/prototype/migrate-shared-parts.php','apply',p['review_sha256']],check=True)
PY
wordpress/portfolio/tests/wp.sh eval-file /repo/wordpress/portfolio/tests/fixture.php > work/portfolio-wp/fixture.json
