#!/usr/bin/env bash
#
# Build and deploy one app stack. Runs from the Jenkins workspace against the host's
# Docker socket, so everything the pipeline needs is a working copy of this repo.
#
#   bash deploy/deploy.sh                 # build the current commit and deploy it
#   bash deploy/deploy.sh --skip-migrate
#   bash deploy/deploy.sh --rollback 4f2c1ab
#
# PROJECT is the one knob a child project changes: it decides the compose project, the
# container names, the image names, the data directory and the names the edge proxy sees.
set -Eeuo pipefail

PROJECT=${PROJECT:-demo}
DATA_DIR=/srv/apps/$PROJECT
REPO_ROOT=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
cd "$REPO_ROOT"

ENV_FILE=${DEPLOY_ENV_FILE:-$DATA_DIR/deploy.env}
# Host-specific knobs live in deploy.env; the environment wins over the file.
read_env() { sed -n "s/^$1=//p" "$ENV_FILE" 2>/dev/null | head -1; }
NPM_REGISTRY=${NPM_REGISTRY:-$(read_env NPM_REGISTRY)}
NPM_REGISTRY=${NPM_REGISTRY:-https://registry.npmjs.org}
KEEP_RELEASES=${KEEP_RELEASES:-$(read_env KEEP_RELEASES)}
KEEP_RELEASES=${KEEP_RELEASES:-3}
API_ENV_FILE=$DATA_DIR/api.env
WEB_ENV_FILE=$DATA_DIR/web.env
BACKUP_DIR=${BACKUP_DIR:-$DATA_DIR/backups}
COMPOSE_FILE=deploy/compose.yaml
API_IMAGE=lumo-$PROJECT-api
MIGRATE_IMAGE=lumo-$PROJECT-api-migrate
WEB_IMAGE=lumo-$PROJECT-web
API_CONTAINER=$PROJECT-api
WEB_CONTAINER=$PROJECT-web
DB_CONTAINER=$PROJECT-postgres
# Compose interpolates ${PROJECT} from the shell environment, which beats --env-file.
export PROJECT

TAG=""
ROLLBACK_TAG=""
SKIP_MIGRATE=0

log() { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
die() { printf '\033[1;31merror:\033[0m %s\n' "$*" >&2; exit 1; }

while (($#)); do
	case "$1" in
		--tag) TAG="${2:?--tag needs a value}"; shift 2 ;;
		--rollback) ROLLBACK_TAG="${2:?--rollback needs a tag}"; shift 2 ;;
		--skip-migrate) SKIP_MIGRATE=1; shift ;;
		-h | --help) sed -n '3,10p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
		*) die "unknown flag: $1" ;;
	esac
done

if [[ ! -f "$ENV_FILE" ]]; then
	# Idiot-proof first run: a job that fails with "write this file first" needs a human
	# before the first green build. Generated once, kept forever.
	mkdir -p "$(dirname "$ENV_FILE")"
	pg=$(od -An -N24 -tx1 /dev/urandom | tr -d ' \n')
	cat >"$ENV_FILE" <<EOF
POSTGRES_PASSWORD=$pg
DATABASE_URL=postgresql://lumo:$pg@postgres:5432/lumo?schema=public
JWT_ACCESS_SECRET=$(od -An -N32 -tx1 /dev/urandom | tr -d ' \n')
API_TAG=latest
WEB_TAG=latest
EOF
	chmod 600 "$ENV_FILE" || true
	log "first run: generated $ENV_FILE (secrets included, this is the only copy)"
fi

# An older deploy.env predates DATABASE_URL being spelled out (compose used to derive it
# from POSTGRES_PASSWORD). Derive it once from the password already in the file rather
# than failing the next compose interpolation.
if ! grep -q '^DATABASE_URL=' "$ENV_FILE"; then
	pg=$(grep '^POSTGRES_PASSWORD=' "$ENV_FILE" | head -1 | cut -d= -f2-)
	[[ -n "$pg" ]] || die "$ENV_FILE has no POSTGRES_PASSWORD — cannot build DATABASE_URL"
	printf 'DATABASE_URL=postgresql://lumo:%s@postgres:5432/lumo?schema=public\n' "$pg" >>"$ENV_FILE"
	log "healed $ENV_FILE: derived DATABASE_URL from POSTGRES_PASSWORD"
fi

# Every other app variable lives here, and the compose file reads it as `env_file`. A
# new SMTP_* / STRIPE_* key is a line in this file — no commit, no compose edit, no job
# change; re-run the job and the container comes up with it.
if [[ ! -f "$API_ENV_FILE" ]]; then
	mkdir -p "$(dirname "$API_ENV_FILE")"
	cat >"$API_ENV_FILE" <<'EOF'
# Extra variables the API reads. One KEY=value per line.
# NODE_ENV, PORT, DATABASE_URL, JWT_ACCESS_SECRET and API_DELAY_MS are set by
# compose.yaml and win over anything written here.
EOF
	chmod 600 "$API_ENV_FILE" || true
	log "first run: created $API_ENV_FILE"
fi

# Vite bakes its VITE_* values at build time, so the front end has its own env file — read
# by the web build, not by any container at runtime. deploy.sh copies it into the checkout
# as .env.production.local just before `docker build`; `.dockerignore` lets that one path
# through.
if [[ ! -f "$WEB_ENV_FILE" ]]; then
	mkdir -p "$(dirname "$WEB_ENV_FILE")"
	cat >"$WEB_ENV_FILE" <<'EOF'
# Build-time variables for the web bundle. One KEY=value per line.
VITE_API_BASE_URL=/api
VITE_DESIGN=true
EOF
	chmod 644 "$WEB_ENV_FILE" || true
	log "first run: created $WEB_ENV_FILE"
fi

compose() { docker compose -p "$PROJECT" -f "$COMPOSE_FILE" --env-file "$ENV_FILE" "$@"; }

# Compose must not put these containers on lumo-edge itself: it would attach the
# service-name alias (`api`), and two projects sharing a network and a service name
# resolve to both containers in round-robin — a 50% error rate that looks like a flake.
# Attaching by container name after `up` keeps the name unique per project.
connect_edge() {
	local container="$1"
	if ! docker network inspect lumo-edge >/dev/null 2>&1; then
		log "no lumo-edge network on this host — $container stays internal"
		return 0
	fi
	if docker inspect -f '{{range $net, $cfg := .NetworkSettings.Networks}}{{$net}} {{end}}' \
		"$container" 2>/dev/null | grep -q 'lumo-edge'; then
		return 0
	fi
	docker network connect lumo-edge "$container"
}

# The tag a release is identified by, and the only thing a rollback needs.
set_tags() { # api_tag web_tag
	local tmp="$ENV_FILE.tmp"
	sed -E "s|^API_TAG=.*|API_TAG=$1|; s|^WEB_TAG=.*|WEB_TAG=$2|" "$ENV_FILE" >"$tmp"
	mv "$tmp" "$ENV_FILE"
}

# ------------------------------------------------------------------ rollback ----

if [[ -n "$ROLLBACK_TAG" ]]; then
	log "rolling back to $ROLLBACK_TAG"
	docker image inspect "$API_IMAGE:$ROLLBACK_TAG" >/dev/null 2>&1 ||
		die "$API_IMAGE:$ROLLBACK_TAG is no longer on this host — rebuild that tag from git"
	docker image inspect "$WEB_IMAGE:$ROLLBACK_TAG" >/dev/null 2>&1 ||
		die "$WEB_IMAGE:$ROLLBACK_TAG is no longer on this host"
	set_tags "$ROLLBACK_TAG" "$ROLLBACK_TAG"
	compose up -d --wait --wait-timeout 180 api web
	connect_edge "$API_CONTAINER"
	connect_edge "$WEB_CONTAINER"
	log "rolled back to $ROLLBACK_TAG"
	exit 0
fi

# ------------------------------------------------------------------- deploy ----

TAG=${TAG:-$(git rev-parse --short=12 HEAD)}
log "release $TAG ($PROJECT)"

# A build needs a few gigabytes of layers. On this box that is worth failing early for:
# a build that dies halfway leaves the previous release running but the disk full.
avail_gb=$(df -Pk "$REPO_ROOT" | awk 'NR==2 { print int($4 / 1024 / 1024) }')
((avail_gb >= 4)) ||
	die "only ${avail_gb}G free on / — run: sudo docker builder prune -af"

log "building $API_IMAGE:$TAG"
docker build --build-arg NPM_REGISTRY="$NPM_REGISTRY" --target runtime \
	-t "$API_IMAGE:$TAG" -t "$API_IMAGE:latest" -f deploy/api.Dockerfile .

log "building $MIGRATE_IMAGE:$TAG"
docker build --build-arg NPM_REGISTRY="$NPM_REGISTRY" --target migrate \
	-t "$MIGRATE_IMAGE:$TAG" -t "$MIGRATE_IMAGE:latest" -f deploy/api.Dockerfile .

log "building $WEB_IMAGE:$TAG"
cp "$WEB_ENV_FILE" apps/web/.env.production.local
docker build --build-arg NPM_REGISTRY="$NPM_REGISTRY" \
	-t "$WEB_IMAGE:$TAG" -t "$WEB_IMAGE:latest" -f deploy/web.Dockerfile .

# The database is converged on its own: it changes when the compose file says so, never
# because an application image was rebuilt.
log "converging $DB_CONTAINER"
compose up -d --wait --wait-timeout 120 postgres

# A dump before every migration: the container swap is reversible, a dropped column is
# not. Kept a week, on the host, outside the checkout.
if ((!SKIP_MIGRATE)); then
	mkdir -p "$BACKUP_DIR"
	dump="$BACKUP_DIR/$PROJECT-$(date +%Y%m%dT%H%M%S)-pre-$TAG.dump"
	log "dumping database to $dump"
	compose exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB"' >"$dump"
	[[ -s "$dump" ]] || die "pg_dump produced an empty archive — refusing to migrate"
	find "$BACKUP_DIR" -name '*.dump' -mtime +"${BACKUP_KEEP_DAYS:-7}" -delete
fi

# Migrate while the previous release still serves. This is the step that decides whether a
# rollback is possible at all: a destructive migration cannot be undone by swapping an
# image, so the rule is expand now, contract one release later.
if ((!SKIP_MIGRATE)); then
	log "running migrations"
	# The tag in deploy.env still names the previous release until set_tags runs below;
	# point this one-off container at the image just built.
	API_TAG="$TAG" compose run --rm --no-deps -T migrate
fi

set_tags "$TAG" "$TAG"

# --no-deps keeps the database out of an application release; --wait blocks until both
# containers answer their own healthchecks instead of returning on "created".
log "swapping $API_CONTAINER and $WEB_CONTAINER"
compose up -d --no-deps --wait --wait-timeout 180 api web
connect_edge "$API_CONTAINER"
connect_edge "$WEB_CONTAINER"

log "smoke testing"
compose exec -T api node -e \
	"fetch('http://127.0.0.1:3000/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))" ||
	die "api /api/health did not answer — docker compose -p $PROJECT -f $COMPOSE_FILE logs api"
compose exec -T web wget -q -O /dev/null http://127.0.0.1/ ||
	die "web did not answer"

# Keep a few releases for rollback. Each API image carries a ~1 GB node_modules layer, so
# a week of unused tags fills the 39G volume; drop builder cache not touched in a day.
prune_releases() {
	local repo="$1" keep="${2:-$KEEP_RELEASES}"
	docker image ls "$repo" --format '{{.CreatedAt}}|{{.Tag}}' |
		sort -r |
		awk -F'|' -v keep="$keep" '$2 != "latest" { if (++n > keep) print $2 }' |
		while read -r tag; do
			docker image rm "$repo:$tag" >/dev/null 2>&1 || true
		done
}
prune_releases "$API_IMAGE"
prune_releases "$MIGRATE_IMAGE" 1
prune_releases "$WEB_IMAGE"
docker image prune -f >/dev/null 2>&1 || true
docker builder prune -af --filter 'until=24h' >/dev/null 2>&1 || true

log "release $TAG is live"
