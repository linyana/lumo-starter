# Deploy

The demo stack on `www.lumo.cab`: `demo-postgres` + `demo-api` + `demo-web`, one compose
project named `demo`. Jenkins checks this repo out, builds two images on the host's Docker
socket, and runs the compose file from the workspace. No registry, no git on the server,
no separate deploy machine.

The product stacks (`lumo-api`, `lumo-web`) are a different thing and are not touched by
anything here — which is why these services are named `demo-*`: on `lumo-edge`, `api` and
`web` already belong to something else.

## The four files

| File | Where it lives | Committed |
| --- | --- | --- |
| `deploy/compose.yaml` | repo | yes |
| `deploy/deploy.sh` | repo | yes |
| `deploy/api.Dockerfile`, `deploy/web.Dockerfile` | repo | yes |
| `deploy/nginx/spa.conf` | repo | yes |
| `deploy/deploy.env.example` | repo | yes |
| `deploy/deploy.env` | **host**, at `/srv/apps/demo/deploy.env` | never |

Deploy is the only thing that reads the Dockerfiles, so they live in `deploy/` and are
built with `-f deploy/api.Dockerfile .` from the repo root. `.dockerignore` has to stay at
the root: it is a property of the build context, not of the Dockerfile.

`/srv/apps` is bind-mounted into the Jenkins container, so the pipeline reads that env file
by the same path the host uses. The file holds two secrets and two tags:

```bash
POSTGRES_PASSWORD=<long random>
JWT_ACCESS_SECRET=<32+ chars>
API_TAG=latest        # rewritten by deploy.sh
WEB_TAG=latest        # rewritten by deploy.sh
```

Keeping it there means the pipeline needs **no credentials at all** beyond the git one, and
nothing secret is ever in the job config or the build log — a secret that lives in job
config is echoed by `sh -xe` and never rotates.

### Adding an app variable later

A second file, `/srv/apps/demo/api.env`, is the API's own `env_file`. Anything the app
reads that isn't one of the five in the table below — SMTP, a payment provider, a feature
flag — is one line there and **nothing else**:

```bash
# on the host
echo 'SMTP_HOST=mail.example.com' >> /srv/apps/demo/api.env
# then re-run the job (or: docker compose -p demo -f deploy/compose.yaml --env-file /srv/apps/demo/deploy.env up -d --no-deps demo-api)
```

The split is deliberate: `deploy.env` is what compose interpolates and the pipeline
manages; `api.env` is what the container reads and only a human touches. `environment:` in
`compose.yaml` wins over `env_file`, so `NODE_ENV=production` cannot be overridden by a
stray line there. The file starts out created empty (with a comment header) by the first
run, and `required: false` means a deleted one leaves the stack booting instead of broken.

| Variable | Where it comes from |
| --- | --- |
| `NODE_ENV` | compose, `production` |
| `PORT` | compose, `3000` |
| `DATABASE_URL` | compose, assembled from `POSTGRES_PASSWORD` |
| `JWT_ACCESS_SECRET` | `deploy.env` |
| `API_DELAY_MS` | compose, `0` |
| anything else | `api.env` |

## Jenkins job

`Demo` is a freestyle project. Its whole build step is one line:

```bash
bash deploy/deploy.sh
```

`deploy.sh` then does, in this order:

```
disk guard ──> build api+web (tag $GIT_SHA and :latest)
      ──> converge demo-postgres ──> prisma db migrate   <-- previous release still serving
      ──> compose up -d --wait demo-api demo-web         <-- healthchecks, not "created"
      ──> /api/health + web smoke ──> prune layers older than a week
```

- **`--wait` and a real smoke test.** `up -d` returns success the moment a container is
  created; a crashloop on boot would otherwise be a green build.
- **`--no-deps` on the application release.** The database is converged by its own line, so
  an api rebuild never restarts Postgres.
- **Two tags per image.** `:latest` is what compose runs; `:$GIT_SHA` is what makes
  `bash deploy/deploy.sh --rollback <sha>` possible. The product jobs tag `:latest` only,
  and that is the one thing here worth not copying.
- **The disk guard.** This box has a 39G root volume; a build that dies halfway leaves
  the previous release running but the disk full. The guard fails before the build instead.

## First run

The whole bootstrap is pasting one line into the `Demo` job and building it. Nothing
to write on the host first: the script generates its own secrets the first time.

```bash
bash deploy/deploy.sh
```

On a fresh host that run:

1. creates `/srv/apps/demo/deploy.env` with `POSTGRES_PASSWORD` and `JWT_ACCESS_SECRET`
   generated from `/dev/urandom` (mode 600), and prints where it is;
   it also creates `/srv/apps/demo/api.env` (empty, comment header) for app variables;
2. checks the disk has 4G free and tells you `docker builder prune -af` if not;
3. builds, migrates, swaps, smokes — and ends with `release <sha> is live`.

That env file is the only copy of those secrets. Everything after this is re-running
the same job — paste nothing, write nothing.

Keep the host honest once:

```bash
ssh ubuntu@www.lumo.cab
sudo docker builder prune -af     # 25.97G of build cache was why / was at 96%
df -h /                           # want 15G+ free before a first build
```

Verify from the host:

```bash
docker ps --filter name=demo- --format '{{.Names}}\t{{.Status}}'
docker exec demo-api node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>r.text().then(t=>console.log(r.status,t)))"
```

## Rollback

```bash
bash deploy/deploy.sh --rollback 4f2c1ab
```

Only the two images move. The migration is **not** undone — which is exactly why migrations
have to be backwards compatible: **expand** in the release that adds a column (nullable,
backfill, write both, read the old one), **contract** one release later. A migration that
drops or tightens something in the same release that starts using it turns a rollback into
a second outage.

## Putting it behind Caddy

Nothing here publishes a host port, matching `/srv/edge`: the demo joins `lumo-edge` and
Caddy reaches it by name. To serve it, add a site and one DNS record
(`demo.lumo.cab → this IP`):

```caddyfile
demo.lumo.cab {
	encode zstd gzip
	handle /api/* {
		reverse_proxy demo-api:3000
	}
	handle {
		reverse_proxy demo-web:80
	}
}
```

```bash
sudo -E docker exec caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
```

Until that record exists, the smoke test inside the script — which talks to the containers
directly — is what tells you a release is good.

## Zero downtime, honestly

- build, converge, migrate, prune: **0s of impact**, all of it while the previous release
  serves.
- `demo-api` recreate: compose stops first, then starts. With `start_interval: 1s` and a
  NestJS boot of a second or two, that is a **2–4 second gap** where port 3000 refuses
  connections. Caddy answers 502 for the requests inside it.
- `demo-web` is static files behind nginx; its swap is sub-second.

Truly zero needs two backends and a proxy that can pick one — blue/green on `lumo-edge`,
or a second `demo-api` in the Caddy upstream. It is not worth it for a demo, and the
container gap is not what a rollout usually gets wrong: the migration is.
