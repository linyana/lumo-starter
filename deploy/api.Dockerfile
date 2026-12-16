#
# Two images come out of this file: `runtime` serves the API, `migrate` runs
# `prisma db migrate`. The production bundle inlines every dependency except the argon2
# native binding (copied into dist/native by `build:prod`), so the API runtime carries no
# node_modules at all. The migration job needs the Prisma CLI, the contract and
# migrations/, so it keeps @lumo/api's full dependency graph.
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
RUN pnpm --filter @lumo/shared build && pnpm --filter @lumo/api build:prod

FROM base AS migrate-deps
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
	pnpm install --frozen-lockfile --prod --ignore-scripts --trust-lockfile --filter @lumo/api...
RUN pnpm --filter @lumo/api... rebuild

FROM node:24-slim AS migrate
ENV NODE_ENV=production
WORKDIR /app
COPY --from=migrate-deps /app/node_modules ./node_modules
COPY --from=migrate-deps /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/prisma.config.ts ./apps/api/prisma.config.ts
COPY --from=build /app/apps/api/migrations ./apps/api/migrations
COPY --from=build /app/apps/api/src/prisma ./apps/api/src/prisma
COPY --from=build /app/packages/shared ./packages/shared
# prisma.config.ts resolves ./src/prisma/contract.prisma and ./migrations from the package
# root, which is why the working directory is the package and not /app.
WORKDIR /app/apps/api
CMD ["./node_modules/.bin/prisma", "db", "migrate"]

FROM node:24-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app/apps/api
COPY --from=build /app/apps/api/dist ./dist
EXPOSE 3000
CMD ["node", "dist/main.js"]
