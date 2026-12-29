#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NODE_PATH=work/portfolio/tooling/node_modules
bash wordpress/portfolio/tests/setup.sh
wordpress/portfolio/tests/wp.sh eval 'if(get_option("as_portfolio_update_v1"))throw new RuntimeException("Fresh disposable baseline required");'
wordpress/portfolio/tests/wp.sh db export - --skip-ssl > work/portfolio-wp/before.sql
docker compose --env-file work/portfolio-wp/.env -f wordpress/portfolio/tests/compose.yml exec -T wordpress tar -C /var/www/html/wp-content -cf - uploads themes/andreas-spricht-bordeaux > work/portfolio-wp/files-before.tar
node wordpress/portfolio/tests/integration.cjs
node wordpress/portfolio/tests/public.cjs
node wordpress/portfolio/tests/editor.cjs
node wordpress/portfolio/tests/fourth-gallery.cjs
wordpress/portfolio/tests/wp.sh eval-file /repo/wordpress/portfolio/tests/faults.php repeat > work/portfolio-wp/evidence/repeat.json
node wordpress/portfolio/tests/plugin-removal.cjs
node wordpress/portfolio/tests/rollback-ui.cjs
node wordpress/portfolio/tests/recover.cjs
wordpress/portfolio/tests/wp.sh plugin install /repo/wordpress/portfolio/releases/andreas-portfolio-update-1.0.0.zip --activate
wordpress/portfolio/tests/wp.sh eval-file /repo/wordpress/portfolio/tests/backend.php resume > work/portfolio-wp/evidence/resume-rollback.json
node wordpress/portfolio/tests/recover.cjs
wordpress/portfolio/tests/wp.sh plugin install /repo/wordpress/portfolio/releases/andreas-portfolio-update-1.0.0.zip --activate
wordpress/portfolio/tests/wp.sh eval-file /repo/wordpress/portfolio/tests/backend.php manual > work/portfolio-wp/evidence/manual-and-protected-rollback.json
node wordpress/portfolio/tests/recover.cjs
