# Deploy

One app stack: `postgres` + `api` + `web`. Jenkins checks this repo out, builds two images
on the host's Docker socket, and runs the compose file from the workspace. No registry, no
git on the server, no separate deploy machine.

## The one knob: PROJECT

`deploy/deploy.sh` line 16 is `PROJECT=${PROJECT:-demo}`. Everything else derives from it:

| what                     | becomes                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------ |
| compose project          | `<PROJECT>`                                                                                |
| containers               | `<PROJECT>-postgres`, `<PROJECT>-api`, `<PROJECT>-web`                                     |
| images                   | `lumo-<PROJECT>-api:<sha>`, `lumo-<PROJECT>-api-migrate:<sha>`, `lumo-<PROJECT>-web:<sha>` |
| data dir                 | `/srv/apps/<PROJECT>/` (deploy.env, api.env, backups)                                      |
| name the edge proxy sees | `<PROJECT>-api`, `<PROJECT>-web`                                                           |
| volume                   | `<PROJECT>_postgres_data`                                                                  |

A child project changes that line, and the two `/srv/apps/demo/...` paths in Jenkins
steps 1–2 — nothing else.
A different `PROJECT` means a clean stack: its own containers, volumes, images and data
dir, side by side with the demo on the same box.

### Why the edge attach is in the shell, not in the compose file

Compose attaches a service to a network under the service's own name (`api`). Two projects
that share a network and a service name resolve to **both** containers in round-robin — a
50% error rate that reads like flakiness. So `compose.yaml` keeps every service on
the project's `internal` network, and `deploy.sh` runs `docker network connect lumo-edge
<container>` after `up` — that attaches the container under its unique name
(`demo-api`), never under the service name.

The product stacks (`lumo-api`, `lumo-web`) are a different thing and are not touched by
anything here: their containers own the `api` and `web` names on `lumo-edge`.

## What is where

| File                                             | Where it lives                       | Committed |
| ------------------------------------------------ | ------------------------------------ | --------- |
| `deploy/compose.yaml`                            | repo                                 | yes       |
| `deploy/deploy.sh`                               | repo                                 | yes       |
| `deploy/api.Dockerfile`, `deploy/web.Dockerfile` | repo                                 | yes       |
| `deploy/nginx/spa.conf`                          | repo                                 | yes       |
| `deploy/deploy.env.example`                      | repo                                 | yes       |
| `/srv/apps/demo/deploy.env`                      | **host**, written by the Jenkins job | never     |
| `/srv/apps/demo/api.env`                         | **host**, written by the Jenkins job | never     |
| `/srv/apps/demo/web.env`                         | **host**, written by the Jenkins job | never     |

Deploy is the only thing that reads the Dockerfiles, so they live in `deploy/` and are
built with `-f deploy/api.Dockerfile .` from the repo root. `.dockerignore` has to stay at
the root: it is a property of the build context, not of the Dockerfile.

`/srv/apps` is bind-mounted into the Jenkins container, so a step in the job writes the
same path the host sees — no ssh, no sudo (both run as uid 1000).

## The Jenkins job

`Demo` is a freestyle project with **three Execute shell steps**, in this order.

### Step 1 — web.env (what the front end is built with)

```sh
set +x

mkdir -p /srv/apps/demo

cat > /srv/apps/demo/web.env <<'EOF'
VITE_API_BASE_URL=/api
VITE_DESIGN=true
EOF
```

### Step 2 — api.env (what the API reads)

```sh
set +x

cat > /srv/apps/demo/api.env <<'EOF'
SMTP_HOST=mail.example.com
SMTP_PORT=465
EOF

chmod 600 /srv/apps/demo/api.env
```

### Step 3 — deploy

```sh
bash deploy/deploy.sh
```

Three things about these steps:

- **`set +x` is per step.** Jenkins runs each Execute shell as its own `sh -xe` process, so
  the `set +x` in one step does not carry into the next. That is why each step that writes
  a file containing secrets starts with it: without it the heredoc is echoed into the build
  log. Step 3 has no secrets, so its trace is fine.
- **Both env files are rewritten on every build.** The job owns them. To add a variable,
  add a line to the right heredoc and build — nothing else.
- **Front-end values are baked at build time.** `VITE_*` is not read by the web container;
  `deploy.sh` copies `web.env` to `apps/web/.env.production.local` right before the Vite
  build, so editing it takes effect on the next build, not on a container restart. That is
  the only difference from `api.env`, which the container reads every time it starts.

### deploy.env lives on the host, not in the job

Step 1 of an earlier draft wrote `deploy.env` from the job too. It is deliberately gone:
that file holds `POSTGRES_PASSWORD` and `JWT_ACCESS_SECRET`, and a job that rewrites it
means a Jenkins edit is the only way to change a secret — and a build silently reverts a
hotfix made on the host. Instead:

- `deploy.sh` **generates** `/srv/apps/demo/deploy.env` on the first run with random
  secrets, and prints where it is;
- after that it only rewrites the two tag lines, so the rest of the file is yours;
- you change it on the host, then run the job again.

```bash
ssh ubuntu@www.lumo.cab
vi /srv/apps/demo/deploy.env    # POSTGRES_PASSWORD, DATABASE_URL, JWT_ACCESS_SECRET
```

The file, for reference:

```bash
POSTGRES_PASSWORD=<letters and digits>
DATABASE_URL=postgresql://lumo:<the same password>@demo-postgres:5432/lumo?schema=public
JWT_ACCESS_SECRET=<32+ chars>
API_TAG=latest        # deploy.sh rewrites this
WEB_TAG=latest        # deploy.sh rewrites this
```

A build applies an edited file on its own: `compose up -d` sees the changed environment
and recreates `demo-api`. If `deploy.env` was created before the first build, the script
keeps it as is — nothing is generated over it.

`deploy.sh` then does, in this order:

```
disk guard ──> build api+web (tag $GIT_SHA and :latest)
      ──> converge demo-postgres ──> pg_dump ──> prisma db migrate   <-- previous release still serving
      ──> compose up -d --wait demo-api demo-web         <-- healthchecks, not "created"
      ──> /api/health + web smoke ──> keep the last 3 releases, prune old cache
```

- **A dump before every migration.** The container swap is reversible; a dropped column is
  not. Archives land in `/srv/apps/demo/backups/` and a week is kept.

- **`--wait` and a real smoke test.** `up -d` returns success the moment a container is
  created; a crashloop on boot would otherwise be a green build.
- **`--no-deps` on the application release.** The database is converged by its own line, so
  an api rebuild never restarts Postgres.
- **Two API images.** `api` carries the bundled `dist/` plus `@lumo/api`'s production
  node_modules (the packages Nest cannot bundle); `api-migrate` is the one-off container
  that carries the Prisma CLI and the full dependency graph to run `prisma db migrate`.
- **Two tags per image.** `:latest` is what compose runs; `:$GIT_SHA` is what makes
  `bash deploy/deploy.sh --rollback <sha>` possible.
- **The disk guard.** This box has a 39G root volume; a build that dies halfway leaves the
  previous release running but the disk full. The guard fails before the build instead.
- **Host knobs.** `NPM_REGISTRY` (defaults to registry.npmjs.org) and `KEEP_RELEASES`
  (defaults to 3) can be set in `deploy.env` or the environment.

## deploy.env vs api.env

They are read at different times by different things, which is why there are two:

|                             | `deploy.env`                                                                   | `api.env`                             |
| --------------------------- | ------------------------------------------------------------------------------ | ------------------------------------- |
| Read by                     | `docker compose --env-file`, while parsing `compose.yaml`                      | the container, via `env_file:`        |
| Feeds                       | `${...}` substitutions in the compose file                                     | `process.env` inside `demo-api`       |
| Holds                       | `POSTGRES_PASSWORD`, `DATABASE_URL`, `JWT_ACCESS_SECRET`, `API_TAG`, `WEB_TAG` | anything else: SMTP, providers, flags |
| Needs a commit to add a key | yes — the compose file has to reference `${KEY}`                               | no — one line, nothing else           |

`DATABASE_URL` is written out in `deploy.env` and read verbatim — compose does not derive
it from `POSTGRES_PASSWORD`. So the password appears twice in that file, once as the
database's own and once inside the URL; they have to match, and a typo fails as
authentication against Postgres rather than as a URL parse. The reason is simple: the line
you debug should be the line that runs.

`environment:` in `compose.yaml` wins over `env_file`, so `NODE_ENV=production` cannot be
overridden by a stray line in `api.env`. `api.env` is `required: false`: a deleted one
leaves the stack booting with fewer variables instead of failing compose.

| Variable                            | Where it comes from       |
| ----------------------------------- | ------------------------- |
| `NODE_ENV`                          | compose, `production`     |
| `PORT`                              | compose, `3000`           |
| `DATABASE_URL`                      | `deploy.env`, written out |
| `JWT_ACCESS_SECRET`                 | `deploy.env`              |
| `API_DELAY_MS`                      | compose, `0`              |
| anything else the API reads         | `api.env`                 |
| anything the build reads (`VITE_*`) | `web.env`                 |

### Adding a variable later

Edit step 2 of the job and add one line to the heredoc, then build:

```sh
cat > /srv/apps/demo/api.env <<'EOF'
SMTP_HOST=mail.example.com
SMTP_PORT=465
STRIPE_TEST_SECRET_KEY=rk_test_...
EOF
```

The next build rewrites the file and `compose up -d --no-deps demo-api` recreates the
container with it. No commit, no compose change. Verify with:

```bash
docker exec demo-api printenv STRIPE_TEST_SECRET_KEY
```

If the value is a secret you do not want in the job config, use a Jenkins Credential
(Secret text) plus the job's "Use secret text(s) or file(s)" binding — the value arrives
as an env var of the step and can be appended to the heredoc.

### The two values that must not change after the first boot

**`POSTGRES_PASSWORD` is read by Postgres only when the data volume is first initialised.**
Changing it after that gives an api that cannot authenticate. Keep the value,
or wipe the database (`docker compose -p demo down -v`). `DATABASE_URL` must keep the
same password in it — if you change one and not the other, the api fails to connect while
Postgres is perfectly healthy. `JWT_ACCESS_SECRET` is free to rotate at any time; the cost
is everyone having to sign in again. It must stay ≥ 32 characters — zod rejects anything
shorter and the api will not boot.

## First run

Paste the two steps, click **Build Now**. On a box that has never run this stack:

1. steps 1–2 create `/srv/apps/demo/web.env` and `/srv/apps/demo/api.env`;
2. `deploy.sh` generates `/srv/apps/demo/deploy.env` with random secrets and prints its
   path — that file is the one you edit on the host (see above);
3. it checks the disk has 4G free and tells you `docker builder prune -af` if not;
4. builds, migrates, swaps, smokes — and ends with `release <sha> is live`.

Do this once on the host, because 25.97G of build cache was why `/` was at 96%:

```bash
ssh ubuntu@www.lumo.cab
sudo docker builder prune -af
df -h /                           # want 15G+ free before a first build
```

Then verify from the host:

```bash
docker ps --filter name=demo- --format '{{.Names}}\t{{.Status}}'
docker exec demo-api node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>r.text().then(t=>console.log(r.status,t)))"
```

If steps 1–2 are left out, `deploy.sh` creates `web.env` (with the defaults shown above)
and `api.env` (empty, comment header) itself, and a later edit on the host survives every
build.

## Rollback

Replace step 3's command temporarily:

```bash
bash deploy/deploy.sh --rollback 4f2c1ab
```

Only the two images move. The migration is **not** undone — which is exactly why migrations
have to be backwards compatible: **expand** in the release that adds a column (nullable,
backfill, write both, read the old one), **contract** one release later. A migration that
drops or tightens something in the same release that starts using it turns a rollback into
a second outage.

## Putting it behind Caddy

Nothing here publishes a host port, matching `/srv/edge`: `deploy.sh` attaches the
containers to `lumo-edge` by container name and Caddy reaches them that way. To serve a
project, add a site and one DNS record (for the demo: `demo.lumo.cab → this IP`):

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
