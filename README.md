# lumo-starter

Full-stack starter: **React 19 + React Router 8 (data mode) + Vite 8 + Tailwind 4 + lumo-ui** on the
front, **NestJS 12 + Prisma ORM 8 + PostgreSQL 18** on the back, wired together by a shared package
that is the single source of truth for types, validation and permissions.

Node 24.11 or newer — Prisma ORM 8's floor — and pnpm 12.

```
apps/web        React SPA, static build, Vite proxies /api in dev
apps/api        NestJS API, JWT access token + rotating refresh cookie
packages/shared zod schemas, permission tables, error codes — imported by both
```

---

## Quick start

```bash
pnpm install
cp .env.example .env          # two keys, both already correct for local dev

pnpm db:up                    # Postgres 18 in Docker (waits for healthy)
pnpm db:contract              # contract.prisma → contract.json + contract.d.ts
pnpm db:migrate               # apply migrations/app to the database
pnpm db:seed                  # one workspace, two members

pnpm dev                      # web :5173 (proxying /api) + api :3000
```

Open <http://localhost:5173>. API docs live at <http://localhost:3000/docs> in development.

### Seeded accounts

All are members of the seeded `lumo` workspace, one role each.

| Email             | Password     | Role in `lumo` | Can                                   |
| ----------------- | ------------ | -------------- | ------------------------------------- |
| `owner@lumo.dev`  | `Owner1234`  | OWNER          | everything: members, roles, deletions |
| `member@lumo.dev` | `Member1234` | MEMBER         | `member:read` only                    |

Sign in as each one and watch Settings → Administration change: a row's delete action and the route's
`access` block read the same grant the API guard evaluates, and that grant comes from the database —
the roles on `role_assignments`, expanded through `role_permissions`.

`OWNER` and `MEMBER` are the two roles the code ships. Everything between them is a workspace's own
business: create a role on the Roles screen, tick the permissions it should carry, and assign it —
that is the shape a real product needs anyway, because no starter can guess a customer's job titles.

A role is held per workspace, so the same person can be an OWNER in one and a MEMBER in another.
Registering a new account asks for a workspace URL, creates that workspace, and makes the account its
OWNER.

---

## Where things live

A workspace answers at `/<slug>/*`. The slug is the one part of a workspace nothing may rewrite: it is
chosen at registration, validated against `WORKSPACE_SLUG_RESERVED`, and no endpoint touches it again.

```
/lumo/overview              the workspace's dashboard
/lumo/settings              Administration: one card per admin surface you may open
/lumo/settings/members      the people in this workspace
/lumo/settings/roles
/lumo/settings/audit
/login  /register           bare pages, outside any workspace
```

Your own settings are not in that list on purpose: profile and preference open as one dialog from the
account popover, with its own nav on the left, and the URL stays wherever it was.

- **`Settings` is the administration door.** Members, roles and the audit log are grouped under
  _Administration_ rather than sitting in the primary rail beside product screens. Each child route
  carries its own `access`, so a person with only `member:read` sees exactly one row and never meets a
  gate they were not meant to pass.
- **Personal settings are not pages, and not routes.** Profile and preference are one dialog with a
  nav of its own, opened from the account popover at the bottom of the rail: it belongs to the user,
  not to a workspace, so switching a workspace must not move it and a link must not point at it.
- **The URL names the workspace.** `WorkspaceScope` holds the tree back until `/:slug` and the
  session's workspace agree: a slug of yours that is not the current one goes through
  `/api/auth/switch-workspace` and a fresh token pair, and a slug that is not yours renders
  "No workspace at /…" instead of another workspace's data.
- **One reserved-word list.** `WORKSPACE_SLUG_RESERVED` in `features/workspace/slug` holds every
  top-level segment the app claims (`login`, `register`, `account`, `api`, `docs`, …). Add a top-level
  route, add its first segment there in the same commit.

---

## Scripts

Root scripts fan out through Turborepo.

| Command                               | What it does                                                   |
| ------------------------------------- | -------------------------------------------------------------- |
| `pnpm dev`                            | shared (tsup watch) + api (nest rspack watch) + web            |
| `pnpm build`                          | shared → api → web, in dependency order                        |
| `pnpm check`                          | format:check + lint + typecheck + test                         |
| `pnpm test` / `test:watch`            | vitest over the guards, the catalog codec and the shared rules |
| `pnpm format` / `format:check`        | oxfmt                                                          |
| `pnpm db:up` / `db:down` / `db:reset` | Docker Compose                                                 |
| `pnpm db:contract`                    | `prisma contract emit`, after every edit to the contract       |
| `pnpm db:plan`                        | `prisma migration plan --name <change>`                        |
| `pnpm db:migrate`                     | `prisma db migrate`, which also points the `db` ref at it      |
| `pnpm db:verify`                      | `prisma db verify`, the database against the contract          |
| `pnpm db:seed`                        | sync the catalog and system roles, then the demo accounts      |
| `pnpm db:studio`                      | Prisma Studio                                                  |
| `pnpm perf`                           | load probe: throughput and percentiles, see _Measuring it_     |

CI runs `pnpm check` (which includes the test suite) and then `pnpm build`.

### Why the dev loop is fast

The API is bundled, so a process start parses one file instead of 1223 modules, and a save recompiles
one bundle instead of restarting onto a fresh module graph:

| step                                        | unbundled | bundled |
| ------------------------------------------- | --------- | ------- |
| `pnpm dev` until the API answers            | 16.5 s    | 4.7 s   |
| save → the API answers again                | 7.5 s     | 3.1 s   |
| `node dist/main.js`, one production process | 6.3 s     | 1.6 s   |

Two thirds of the bundled start is now V8 parsing 8.5 MB of JavaScript; the rest is Nest's own wiring.
Three rules keep the numbers there:

- **One compiler.** `nest-cli.json` picks `rspack` for `build` and `dev` alike, with
  `bundleDependencies`, so there is no second config to keep in step — which is why the `swc` builder
  and a `.swcrc` are deliberately not used here.
- **`dev` declares no `dependsOn`** (`turbo.json`). A `^build` there puts `@lumo/shared`'s
  declarations — seven seconds of `tsup` — in front of every start. The bundle reads
  `packages/shared/dist/index.js`, which `postinstall` and `tsup --watch` produce.
- **`tsup --watch` emits JS only** (`dts` is `!watching` in its config). Declarations exist for
  `typecheck`, which turbo runs against a cached `build` — never for a dev start.

Four packages stay outside the bundle because they cannot live in one: `argon2` (native addon),
`pino` (its transport spawns a worker thread that resolves `pino-pretty` by name), `esbuild`
(platform binary, pulled in by the Prisma toolchain) and `swagger-ui-dist` (served from disk). Nest
writes them into `dist/package.json`, so deploying means `npm install --omit=dev` inside `dist/` — or
shipping `node_modules` — before `node dist/main.js`.

If a start regresses, count the graph instead of guessing: `node --cpu-prof dist/main.js` and look for
`internalModuleStat`, or check that `bundleDependencies` did not stop bundling a dependency that grew
a native binding.

---

## How the "single source of truth" actually works

Everything below comes from **one edit** in `packages/shared`:

```
packages/shared/src/
  index.ts                  the one barrel; consumers never import below it
  features/                 the business: one folder per feature (product, order…)
    role/                   a role's wire shape, create/update, and the rules a role must satisfy
    setting/                stored preferences: content schema, wire row, patch input
    member/                 a person in a workspace: wire shape, create/update input, list query
    workspace/              the workspace a session is acting inside, and the URL it answers at
  common/                   everything cross-cutting
    auth/                   register & login schemas, the sign-in response, the session
    field/                  email / password / name: rules + the sentence each shows
    rbac/                   who may do what
      permission/           PERMISSION_KEYS + PERMISSION_CATALOG: one entry per capability, and its parent
      role/                 SYSTEM_ROLES + SYSTEM_ROLE_PERMISSIONS (what the code ships seeded)
      access/               the grant, the conditions, and the one `hasPermission` check
    error/                  ERROR_CODES: the eight codes a client can switch on
    pagination/             page / pageSize / order
    api/                    the response envelope
```

| Derived artifact               | How                                                              |
| ------------------------------ | ---------------------------------------------------------------- |
| TypeScript types               | `z.infer<typeof registerSchema>` — never hand-written twice      |
| API request validation         | `@ZodBody(registerSchema)` on the controller                     |
| Form validation in the browser | the same schema, in `safeParse`, feeding Base UI's `Form errors` |
| Swagger request bodies         | `z.toJSONSchema()` via the `ApiZodBody` decorator                |
| Permission check (server)      | `hasPermission({ permissions, required })` in `PermissionsGuard` |
| Permission check (client)      | `useAuth().can()` over the `permissions` the session carried     |
| Nav/route visibility           | the same grant, through `allows()` / `filterAccess()`            |

A permission is one capability. `PERMISSION_KEYS` is the ordered list of them and the union the
compiler knows; `PERMISSION_CATALOG` describes each one and is `satisfies Record<Permission, …>`, so a
key without a label, a hint or a group fails compilation, and a `parent` naming a key that does not
exist fails it too.

Two fields, two jobs:

- **`group`** (`read` / `create` / `update` / `delete`) only says which column a capability is filed
  under. It is presentation: a column never claims that holding it implies anything.
- **`parent`** is the only relation with meaning. A capability that refines another one implies it:
  `member:export` refines `member:read`, so a role that may download the member list also reads it,
  and `effectivePermissions()` walks that upward, once. The reverse never holds at check time — a role
  carrying only `member:read` does not satisfy `member:export`, which is why the Export button is on
  the members screen for some people and not others. The role form pre-ticks refinements when a parent
  is taken, so the default is everything under it; the stored grant is still one key per ticked box.

`permissionTree()` turns the catalog into rows (resources) and cells (groups) holding roots and their
refinements, leaving a group a resource does not offer empty — which is what the grid renders as a gap.

The catalog is also checked in the other direction: `RouteAccessAudit` refuses to boot when a key in
`PERMISSION_KEYS` is required by no route, because a role granting it would buy nothing.

Nothing expands a role into actions on the client. The API resolves the grant and hands the session
its `permissions` array; the client only reads it. A key that is no longer in the catalog is dropped
on the way out of `apps/api/src/common/db/codec/index.ts` with a warning naming it — a stale row must
not turn every request of one principal into a 500.

---

## API contract

```
POST   /api/auth/register     { email, username, workspaceSlug, password, confirmPassword } → session
POST   /api/auth/login        { email, password } → session + Set-Cookie refresh
POST   /api/auth/refresh      (cookie) → session — rotates the token, keeps the workspace
POST   /api/auth/logout       (cookie) → 204, clears the cookie
POST   /api/auth/switch-workspace { workspaceId } → session + Set-Cookie refresh
GET    /api/auth/me           → session
PATCH  /api/auth/me           { username?, email? } → { user }   (the signed-in user)

session = { accessToken, user, permissions, workspace, workspaces }
          // permissions = what this principal may do in `workspace`; the token carries only sub + wid

GET    /api/members           ?page&pageSize&search&sort&order      (member:read)
GET    /api/members/export    ?search&email&sort&order              (member:export)  CSV, not enveloped
GET    /api/members/assignable-roles                                (member:read)
GET    /api/members/:id                                              (member:read)
POST   /api/members           { email, username, password, roles? }  (member:create)
PATCH  /api/members/:id       { email, username, roles }             (member:update)
DELETE /api/members/:id                                              (member:delete)
POST   /api/members/batch-delete   { ids }                           (member:delete)

GET    /api/roles                                                    (role:read)
GET    /api/roles/:id                                                (role:read)
POST   /api/roles             { name, description?, permissions }     (role:create)
                                                                     /lumo/settings/roles/new is the page
PATCH  /api/roles/:id         { name, description?, permissions }     (role:update, this workspace's own)
DELETE /api/roles/:id                                                (role:delete, its own again)

GET    /api/audit             ?limit&action&targetId                 (audit:read)
```

The bracket is the route's declared access rule, and it is the same value the guard reads: a route
with none of the three decorators is refused at boot, as is a catalog permission no route requires. A
permission in that bracket is **added to the privilege check** below — holding `member:update` does not
mean you may edit every member.

Every `/api/members` route reads and writes **memberships of the workspace in the access token**,
never the `users` table alone: a row is a person _in this workspace_, so the list is that workspace's
people, `roles` on a row are `{ key, name }` pairs assigned here, and `DELETE` removes the membership
rather than the global identity. A `roles` array in a create/update body is a list of **keys**,
resolved against the system roles and the workspace's own; an unknown key is a `VALIDATION_FAILED`.
Omit it on `POST` to start the member on the base role; omit it on `PATCH` to leave the roles alone.

```
GET    /api/settings/me       → { setting: { type, content, updatedAt } }   (any signed-in user)
PATCH  /api/settings/me       { pageSize? } → { setting }                (any signed-in user)

GET    /api/health            terminus probe: database ping, pool counters, query percentiles
GET    /api/health/live       { status: 'ok' } — process liveness, no database dependency
```

Success: `{ "data": … }`. Failure: `{ "error": { code, message, details? } }` where `code` is the
`ErrorCode` union and `details` carries `{ path, message }[]` of ready-to-show field sentences for
`VALIDATION_FAILED`.

---

## Authentication model

- **Access token** — short-lived JWT (5m, `ACCESS_TOKEN_TTL`), returned in the body, kept in
  memory by the client (`src/lib/http/client.ts`). Never `localStorage`, never a cookie. It carries
  `sub`, `wid`, `mid` and **the grant itself** (`roles`, `perms`), so authorizing a request is a
  signature check and nothing else: no query, no cache lookup, no session store (`common/auth/claims`).
  The price is that a role edit, a permission change or a removed membership reaches that user on
  their next token instead of their next request — which is why the token is 5 minutes and why
  `refresh` re-reads the grant from the database. Switching workspaces means a new token, not a new
  request shape. A token minted before a permission left `PERMISSIONS` fails to parse and answers
  `UNAUTHORIZED`, so the client refreshes instead of running on a stale list.
- **Refresh token** — opaque random string in an `httpOnly` cookie scoped to `Path=/api/auth`,
  stored server-side only as a SHA-256 hash, rotated on every use. A session belongs to one workspace,
  so a refresh restores the workspace the user switched to, and a revoked membership ends it.
- **Reuse detection** — presenting an already-rotated token revokes every live session for that user
  and answers `UNAUTHORIZED` with a message saying so. The exception is a token rotated seconds ago:
  a reload aborts the response carrying its successor, so inside `REUSE_GRACE_MS` (30 s) it rotates
  again instead of killing the family. Logout and theft leave `replacedBy` empty, so they stay final.
- **CSRF** — the access token travels in `Authorization`, so a forged form post has nothing to ride
  on. The cookie is `SameSite=Lax` and same-origin in dev via the Vite proxy.
- **Client refresh** — `refreshSession()` is single-flight: ten parallel 401s produce one refresh.
  Its outcome keeps _expired_ (the server rejected the cookie) apart from _unavailable_ (the server
  did not answer), so a failed check at boot shows a retry screen instead of signing the user out.

Deploy the SPA and the API on the same origin behind a reverse proxy (`/api` → api). Cross-site
cookies would require `SameSite=None; Secure` and a CSRF token, which this starter deliberately
avoids.

---

## Running more than one instance

One container is one Node process holding no state a request depends on: no session store, no
in-memory grant cache, no sticky routing. Scaling is "copy the container and put a balancer in
front", and every choice below exists to keep that true.

- **Authorization costs no query.** `JwtAuthGuard` reads the grant from the token
  (`common/guards/jwt-auth.guard.ts`), which is what keeps database load proportional to _data_ read
  rather than to _requests served_. Adding instances adds capacity; it does not add logins' worth of
  `SELECT`s.
- **The pool is ours, bound to the driver** (`common/db/pool`, wired in `common/db/db.service.ts`).
  `DbPool` wraps a `pg.Pool` built by Prisma's `createPgPool` and hands it to the driver's `pg`
  binding, so the app keeps control of checkout (fail-fast acquire timeout, pool counters) while
  every connection still starts with `statement_timeout`, `idle_in_transaction_session_timeout`,
  `application_name` and the target's `DateStyle` in its **startup packet**: a startup setting is the
  session default, so `RESET ALL` restores it and a transaction-pooling proxy cannot move a
  statement onto a connection that lacks it. Idle socket loss is logged by the pool instead of
  disappearing silently.
- **The connection budget is `instances × pool.max`** (`DB.pool.max`, 10). Postgres allows
  `max_connections` (100 in the compose file) in total, so past ~9 instances add PgBouncer in
  transaction mode and lower `max`, or lower `max` and add replicas — either way the number to watch
  lives in this repository, not on a server.
- **Rate limits count a principal** (`PrincipalThrottlerGuard`), not an address: behind a balancer every
  client can share one address, and one client can hold many. The counter is per instance, so the
  effective limit is `instances × THROTTLE.limit` until a shared store is plugged in.
- **Overload fails fast, handshakes do not.** `DB.pool.acquireTimeoutMillis` (3 s) bounds waiting
  for a checked-out connection and turns a saturated pool into a retryable `503 SERVICE_UNAVAILABLE`;
  `DB.pool.connectTimeoutMillis` (10 s) separately bounds opening a new connection, so a slow
  TCP/startup handshake does not consume the checkout budget. `DB.session.statementTimeoutMillis`
  caps a runaway statement at the server, and `DB.transactionTimeoutMillis` also becomes
  `idle_in_transaction_session_timeout`.
- **Pagination reads in parallel.** `paginate` runs the count and the page as two concurrent
  statements, not inside a transaction: a transaction cost two extra round trips per list response
  and bought only the promise that `total` and `items` agree, which a concurrent insert breaks for a
  caller anyway. Measured on the dev box: 203 → 334 requests/s on `/api/members`.
- **The port is `PORT`**, defaulting to 3000, because a container platform assigns it.

### Database policy

The pool and timeout policy is code, not env: `apps/api/src/common/db/config/index.ts` exports `DB`,
and changing a number there is the whole edit. The defaults are sized for a single instance and are
safe to leave alone in small deployments.

| Constant                                   | Default     | What it does                                                                            |
| ------------------------------------------ | ----------- | --------------------------------------------------------------------------------------- |
| `pool.max`                                 | `10`        | Connections per instance; budget is `instances × pool.max`                              |
| `pool.connectTimeoutMillis`                | `10000`     | TCP connect + startup/auth handshake for a new connection, and the boot probe's timeout |
| `pool.acquireTimeoutMillis`                | `3000`      | Waiting for a checked-out connection; expires as a retryable 503                        |
| `pool.idleTimeoutMillis`                   | `300000`    | Idle connection lifetime; `0` keeps connections open                                    |
| `session.statementTimeoutMillis`           | `10000`     | Server-side per-statement cap; `0` disables it                                          |
| `transactionTimeoutMillis`                 | `10000`     | Interactive transaction timeout, reused as the server's idle-in-transaction backstop    |
| `retry.attempts` / `retry.baseDelayMillis` | `8` / `500` | Boot-time connection attempts; the retry delay doubles up to 5 s                        |
| `session.applicationName`                  | `lumo-api`  | `application_name` on every session                                                     |

`GET /api/health` reports the live `pool` counters — `max`, `total`, `idle`, `checkedOut`,
`waiting`. A `waiting` above zero means requests are parked at the checkout gate and the next ones
will expire at `pool.acquireTimeoutMillis`. Use `GET /api/health` as the readiness probe and
`GET /api/health/live` as the liveness probe: a database outage should not make an orchestrator
restart an otherwise healthy process.

### Pooling in front of Postgres

PgBouncer in transaction mode works, and is what lets `instances × pool.max` exceed
`max_connections`. Two things were verified against a live PgBouncer 1.24 in that mode:

- The driver's `DateStyle` and a startup `application_name` arrive intact: `options=-c
  application_name=lumo-api` is accepted and the name shows in `pg_stat_activity`.
- **Startup `statement_timeout` and `idle_in_transaction_session_timeout` are rejected** —
  `unsupported startup parameter in options: statement_timeout`, a connection-level `08P01`. So a
  deployment behind PgBouncer either whitelists them (`ignore_startup_parameters`, which drops the
  timeout — do not) or sets them on the role (`ALTER ROLE lumo SET statement_timeout = '10s'; ALTER
  ROLE lumo SET idle_in_transaction_session_timeout = '10s'`). The second is the one that keeps the
  guarantee, and it is deliberately not a migration: DDL on a large table would inherit the same
  10 s.

---

## Measuring it

`pnpm perf` logs in, then drives `/api/members` and `/api/auth/me` for a fixed window and prints
throughput, p50/p95/p99 and every refusal by reason. It reads `GET /api/health`, which reports the
query percentiles the client collects and the pool counters, so a run tells you whether the API, the
connections or the database is the wall.

```bash
API_DELAY_MS=0 pnpm --filter @lumo/api dev    # a delay caps every run at 1 request/second
pnpm perf                                     # CONCURRENCY, DURATION_S, PATHS, BASE_URL, THROTTLE_LIMIT
```

`THROTTLE_LIMIT` exists for exactly this: at the shipped 120/minute every run measures the limiter
after the first second. Leave it unset in production.

Two numbers from this repo's dev box (Windows, Postgres in Docker Desktop, no delay, one instance):

|                                       | before     | after      |
| ------------------------------------- | ---------- | ---------- |
| `GET /api/health`, single request p50 | 15 ms      | 3 ms       |
| `/api/members`, 10 connections        | 203 req/s  | 334 req/s  |
| ceiling from ~30 connections on       | ~210 req/s | ~320 req/s |

The 15 ms was `delay(0)`: `DelayInterceptor` piped every response through rxjs `delay`, which schedules
one timer per request even when the delay is zero, and a timer on this platform resolves in
milliseconds of wall clock.

The plateau is the dev box, not the code: every round trip crosses Docker Desktop's user-space port
forwarder, which costs ~12 ms under concurrency against 0.6 ms into Postgres directly. An application
process in the same network as the database removes that hop entirely — run the probe on the target
before sizing it.

---

## Authorization

Four tables, three orthogonal axes, and nothing else:

```
permissions        key, description          the actions the code can check (synced from code)
roles              key, name, workspaceId?    a named set; system = true belongs to the code
role_permissions   (roleId, permissionKey)    what a role carries
role_assignments   (membershipId, roleId)     who holds it here
```

A permission is `resource:action`. A role is a bundle. An assignment is scoped by the membership it
hangs from, so "where it applies" is never encoded in a role's name (`project_admin`, `order_editor`)
— that is how a homegrown RBAC rots into N×M roles.

Two rules decide whether a privilege change goes through, and they live in one place
(`modules/roles/assignments/guard.ts`) so every path that writes an assignment or a role's permissions
gets both:

| Rule                 | What it stops                                                         | Where it comes from             |
| -------------------- | --------------------------------------------------------------------- | ------------------------------- |
| **can-assign range** | granting a permission you do not hold, to anyone — including yourself | ARBAC's _can-assign_ constraint |
| **cardinality**      | demoting or deleting the last OWNER                                   | RBAC2's cardinality constraint  |

Range is checked on assignment _and_ on role create/update: a role that may manage roles but holds
little cannot mint one that holds more, and cannot widen its own. The cardinality check runs first, so
the last owner reads "The last owner cannot be demoted" rather than a generic refusal.

Changing your **own** roles is allowed, as long as both rules pass: leaving a workspace by dropping
your own role is a normal thing to want.

Every one of these writes appends an `audit_events` row in the same transaction — actor, action,
target, and `before`/`after` snapshots. Rows are never updated or deleted (the actor is stored by
value, so the log still reads after the account is gone), and `GET /api/audit` shows them.

### Keeping "at least one owner" true

The cardinality rule is a count, so it is a read-then-write: two owners demoting themselves at the
same moment would each see the other and both commit, leaving a workspace nobody can administer. Every
path that can remove an owner therefore takes the workspace row first (`lockWorkspace` →
`SELECT id FROM workspaces WHERE id = $1 FOR UPDATE`) and only then counts and writes, inside one
transaction. Two concurrent demotions now end with one `200` and one refusal.

A database trigger would enforce this for writes that bypass the API too, at the cost of logic Prisma
cannot see and cannot test in TypeScript. This starter keeps it in the service and ships the query
that finds such a workspace instead — run it after any hand-written SQL:

```sql
SELECT w.id, w.slug
FROM workspaces w
WHERE NOT EXISTS (
  SELECT 1
  FROM memberships m
  JOIN role_assignments ra ON ra."membershipId" = m.id
  JOIN roles r ON r.id = ra."roleId"
  WHERE m."workspaceId" = w.id AND r.system AND r.key = 'OWNER'
);
```

Repairing one is an `INSERT INTO role_assignments` of the OWNER role onto the membership that should
own it.

---

## Common tasks

**Add a permission** — add the key to `PERMISSION_KEYS` and describe it in `PERMISSION_CATALOG`: a
label, a hint, and the `group` it is filed under. Refining an existing capability is one more field,
`parent: '<the key it refines>'`. Then require it on the route it governs with `@RequirePermissions` —
the boot audit refuses a catalog entry that guards nothing. The catalog syncs itself on every API
boot. Guards, nav and buttons follow: the role form needs no change, it draws whatever the catalog says.

**Add a role** — two shapes, picked deliberately:

- **A role the product ships** → add it to `SYSTEM_ROLES`, `SYSTEM_ROLE_META` and
  `SYSTEM_ROLE_PERMISSIONS`, then `pnpm db:seed`. It lands with `system = true` and the API will
  refuse to edit or delete it: code owns it. Removing a key from `SYSTEM_ROLES` deletes the role on
  the next seed, and every assignment that held it with it.
- **A role a workspace shapes itself** → nothing to code. `POST /api/roles` writes a row with
  `system = false` and that workspace's id, and its admins edit it from the Roles screen. Its key is
  slugged from the name once and never changes, so assignments survive a rename.

A role's permissions are a set: editing one replaces them for everyone holding it, on their next
request.

**Add a failure** — pick a code for the status, then state the sentence at the throw site. Nothing
else grows when a feature does:

```ts
throw new AppException({ code: 'CONFLICT', message: 'That email is already registered' });
throw new AppException('NOT_FOUND'); // default text for that code
throw new AppException(); // 500, default text
```

The only table is `apps/api/src/common/errors/table/index.ts`: one line per code with its status and
default sentence, and `Record<ErrorCode, …>` makes a new code a compile error until it has both.
Shared holds the `ErrorCode` union and nothing else about errors — wording lives where the rule
lives: field sentences inside the shared zod schemas (so a form and the API cannot disagree), and
business sentences at the throw site.

**Add an endpoint** — write or reuse a zod schema in `packages/shared/src` — one verb, one schema:
`features/<feature>/<verb>/index.ts` for a business body, `common/<domain>/schema/index.ts` for a
cross-cutting one — then add the handler with `@ZodBody` / `@ZodQuery` / `@ZodParams` and gate it
with `@RequirePermissions(...)`.

**Add a screen** — add `apps/web/src/pages/<domain>/<screen>/index.tsx`, one line in that domain's
`index.ts`, and a row in the table in `apps/web/src/routes.tsx` (`layout`, then `access` for a
gated page or `audience` for a bare one, and an optional `nav`); `providers/routes` puts every shell
row under `/:slug`, wraps it in the guards, and builds its nav row with the same slug. Call the API
through
`apps/web/src/api/<resource>/index.ts` — written with the typed `api` helper, so no screen names a
URL — and hold the result with `useHttp`, or `useQuery`, which is `useHttp` plus the page, the order,
the address bar and the filters, for a screen that shows a list. The filters are the `<Field name>`s
inside `<Form form={list.form} initial={list.opened} onChange={list.write} settle={300}>`, so no
screen names a `value` or a setter either. Give a table the same object and its `sortKey`-ed columns
become sortable titles; nothing else has to be wired. A settings page that saves as the user leaves
a field holds its fields with `useAutoSave({ form, schema, initial, endpoint })`: it validates the
field being left, sends that field alone when it differs from the last confirmed value, and returns
`blur`, `enter`, `busy` and `failed` for the control.

**Change a table** — edit `apps/api/src/prisma/contract.prisma`, then `pnpm db:contract`,
`pnpm db:plan --name <change>` and `pnpm db:migrate`.

Migrations were squashed into one `init` while the starter had no deployments; `pnpm db:reset` drops
the volume, and `pnpm db:migrate` replays `apps/api/migrations` onto it.

**Watch a loading state** — set `API_DELAY_MS=1200` in `.env` and restart the API: every response,
including failures and `POST /auth/refresh`, arrives that many milliseconds later, so the app's own
startup loader keeps time with the screens behind it. A reload that aborts the refresh costs nothing:
the same cookie still returns a pair inside the reuse grace window. Back to `0` when the spinner is
believable.

---

## Gotchas

- **The API ships as one bundle** — `nest-cli.json` sets `builder: rspack` with `bundleDependencies`,
  so `dist/main.js` carries Nest, Prisma ORM and zod, and `dist/package.json` names the four that stay
  external (`argon2`, `pino`, `esbuild`, `swagger-ui-dist`). `rspack.config.js` exists for one reason:
  `@nestjs/terminus` imports `@nestjs/typeorm` from a `loadPeer()` nothing calls, and Nest's defaults
  do not know that peer. A dependency that reads its own files or ships a native binding belongs
  there or in `bundleDependencies.exclude` — not in a boot failure to debug. Expect your editor to
  underline `bundleDependencies` as an unknown property: schemastore's schema for `nest-cli.json` has
  `additionalProperties: false` and predates the flag, while the CLI does read it. `nest-cli.json`
  itself must stay strict JSON, so the note lives here rather than next to the line.
- **Prisma ORM 8** — the models are `apps/api/src/prisma/contract.prisma` and the connection is
  `apps/api/prisma.config.ts`; there is no `schema.prisma` and no generated client. `pnpm db:contract`
  after every contract edit, and commit `contract.json` and `contract.d.ts` with it — CI re-emits the
  contract and fails on a diff.
- **The API is ESM** — every relative import ends in `.js`, because Node resolves the build's imports
  itself. A CommonJS build only _appears_ to work.
- **TypeScript is pinned to 6** — Nest's CLI and `tsup`'s declaration step both read the compiler
  API, which TypeScript 7 does not ship.
- **The UI kit belongs to this repository** — `apps/web/src/components` is maintained here, not
  installed from a registry: no `bunx shadcn add`, no upstream to diff against, no `components.json`.
  It is grouped by what a component is for — `form/ overlay/ display/ feedback/ navigation/ data/` —
  and each one is a folder that opens up twice: `index.tsx` is the shape a screen wants, `parts/` is
  the same component taken apart. All of it is linted, formatted and edited like the rest of `src`.
- **The AI skill** is landed locally, not committed: it goes to `.agents/skills/lumo-ui`
  (`bunx skills`), and `bunx skills update` refreshes it.
- **`.env` holds only `DATABASE_URL` and `JWT_ACCESS_SECRET`** — everything else is a constant in
  `apps/api/src/common/config/runtime/index.ts` (port, log level, token lifetimes, throttling). The
  exception is `API_DELAY_MS`, a test knob rather than config: it holds every response back so
  spinners and empty states are visible, `@SkipDelay()` opts a route out, and production ignores it.
- **Cookies are host-only**, `Secure` outside development. A subdomain deployment widens the cookie
  domain in `refresh-cookie/index.ts` and nowhere else — a security decision, not a config change.
- **Permissions are code, roles are rows** — `PERMISSIONS` is the only place an action is defined and
  `syncAuthorizationCatalog` copies it into the `permissions` table on every boot;
  roles exist in the database because a workspace may invent them at runtime. Never write a
  permission row by hand.
- **System roles cannot be edited through the API** — `system = true` rows belong to
  `SYSTEM_ROLE_PERMISSIONS`; `PATCH`/`DELETE` answer `FORBIDDEN`. A partial unique index plus a CHECK
  constraint in the init migration keep "system means no workspace" true even if a bug tries.
- **`users` is the row, `members` is the surface** — `/api/members` lists memberships, so a member's
  `id` is the user id while the assignment and the audit target are the membership's. There is no
  display name: a person is `username` plus `email`, and `users` has no `name` column to grow back.
- **Roles live on `role_assignments`, not on `users`** — the same person can be OWNER in one workspace
  and MEMBER in another, so nothing may read a role from the user row.
- **Roles are offered, not listed** — the member editor asks `GET /members/assignable-roles` (gated by
  `member:read`), which answers with the roles this principal actually covers. So editing members no
  longer needs `role:read`, and a role that may edit members does not have to read the role catalog.
- **A role-blind principal can still invite** — an empty `roles` on `POST /api/members` falls back to the
  base role (`BASE_ROLE_KEY`, i.e. `MEMBER`), and a principal without `role:read` may name nothing else.
- **A route with no access rule does not open, it crashes** — `PermissionsGuard` refuses a handler
  that carries none of `@Public`, `@AuthenticatedOnly` or `@RequirePermissions`, and
  `RouteAccessAudit` reads the controller tree on boot and refuses to start when it finds one. Deny by
  default is the whole point: the next controller someone adds either names a permission or says out
  loud that any signed-in principal may reach it.
- **Privileges only move down** — `AssignmentGuard` holds both sides of a change: you cannot **grant**
  a permission you do not hold, and you cannot **touch a subject** (a member, a role) carrying one you
  do not hold. Only the first check is the obvious one; without the second, a manager with
  `member:update` could strip an owner's roles or delete a role richer than their own.
- **A role is assigned inside the workspace that owns it** — `replaceAssignments` is the single choke
  point and re-reads the membership's `workspaceId` before writing, since `role_assignments` itself
  carries only two ids and a foreign key cannot say "system, or this workspace".
- **The audit log is append-only** — no update path, no delete path, and `before`/`after` hold the
  snapshot rather than a pointer to a row that may since have changed.
- **Settings are user-scoped on purpose** — `settings` keys on `(type, ownerId)`. A workspace-level
  setting would need `workspaceId` in that unique key, and a nullable column in a Postgres unique
  index does not collide, so the `type_ownerId` upsert would silently stop being unique.

---

## Layout

```
.
├── apps
│   ├── api
│   │   ├── nest-cli.json                # rspack builder + bundleDependencies: the whole pipeline
│   │   ├── rspack.config.js             # one IgnorePlugin for a peer `@nestjs/terminus` never loads
│   │   ├── migrations/                  # planned migrations, one folder each
│   │   ├── src/prisma/{contract.prisma,contract.json,contract.d.ts,db.ts}
│   │   ├── src/prisma/{seed.ts,catalog.ts}
│   │   ├── prisma.config.ts             # Prisma ORM 8 contract + connection config
│   │   ├── src/common/                  # pipes, filters, guards, swagger, db
│   │   └── src/modules/{audit,auth,authorization,members,roles,workspaces,health}
│   └── web
│       ├── src/routes.tsx               # the route table: page, access, audience, nav
│       ├── src/api/{audit,auth,members,roles,settings} # every call the client makes, one folder per resource
│       ├── src/pages/{auth,settings,account,workspace} # screens, one folder each, grouped by domain
│       ├── src/providers/auth          # the session (user + workspace) and the guards a route asks for
│       ├── src/providers/access        # the grant a gated row is filtered by
│       ├── src/providers/routes        # the table turned into route objects, plus the rail rows
│       │                                # and the `/:slug` scope every workspace route hangs off
│       ├── src/providers/layout/{frame,shell,auth} # the rail block, the shell on it, the auth column
│       ├── src/hooks/{use-http,use-query,use-roles,use-global} # one request, a list, the assignable roles, the store
│       ├── src/lib/{http,form,toast,…}  # transport and the small shared modules
│       └── src/components/{form,overlay,display,feedback,navigation,data} # the kit
└── packages/shared                      # the single source of truth
```
