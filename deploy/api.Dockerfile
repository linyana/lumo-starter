#
# Two images come out of this file: `runtime` serves the API, `migrate` runs
# `prisma db migrate`. The runtime image installs only @lumo/api's production dependency
# graph next to the bundled dist/ — Nest writes the packages that cannot be bundled into
# dist/package.json, and they resolve from that node_modules. The migration image keeps
# @lumo/api's full dependency graph because it needs the Prisma CLI, contract and
# migrations/.
#
# Debian slim, not alpine: argon2 is the only native module and its prebuild is a glibc
# build (`prebuilds/linux-x64/argon2.glibc.node`), so nothing is compiled and no toolchain
# ships in the image.

FROM node:24-slim AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ARG NPM_REGISTRY=https://registry.npmjs.org
# npm reads npm_config_registry; pnpm 12 reads pnpm_config_registry.
ENV npm_config_registry=$NPM_REGISTRY
ENV pnpm_config_registry=$NPM_REGISTRY
# The lockfile is committed and checked in CI; image builds must not spend minutes
# re-fetching registry metadata to re-verify it.
ENV pnpm_config_trust_lockfile=true
# Pinned to the version in package.json (`packageManager`). corepack is gone from Node
# 25 onward, and a starter should not hand that surprise to every project made from it.
RUN npm install -g pnpm@12.16.1
WORKDIR /app

FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
	pnpm install --frozen-lockfile --ignore-scripts --trust-lockfile --filter @lumo/api...
RUN pnpm --filter @lumo/api... rebuild

FROM deps AS build
COPY . .
RUN pnpm --filter @lumo/shared build && pnpm --filter @lumo/api build

FROM base AS prod-deps
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
	pnpm install --frozen-lockfile --prod --ignore-scripts --trust-lockfile --filter @lumo/api...
RUN pnpm --filter @lumo/api... rebuild

FROM base AS migrate
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/apps/api ./apps/api
COPY --from=build /app/packages/shared ./packages/shared
# prisma.config.ts resolves ./src/prisma/contract.prisma and ./migrations from the package
# root, which is why the working directory is the package and not /app.
WORKDIR /app/apps/api
CMD ["./node_modules/.bin/prisma", "db", "migrate"]

FROM node:24-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/packages/shared ./packages/shared
WORKDIR /app/apps/api
EXPOSE 3000
CMD ["node", "dist/main.js"]
