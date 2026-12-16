#
# A Vite SPA is a directory of files: the build stage does the work and the runtime stage
# is nginx serving them. Nothing of the toolchain ships.

FROM node:24-slim AS build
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

COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/web/package.json apps/web/package.json
COPY apps/api/package.json apps/api/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
	pnpm install --frozen-lockfile --ignore-scripts --trust-lockfile --filter @lumo/web...

# VITE_* values are baked in here, not at runtime. deploy.sh copies
# /srv/apps/<project>/web.env into the checkout as apps/web/.env.production.local right
# before this build; `.dockerignore` lets that one path into the context. Building the
# image by hand leaves VITE_DESIGN unset, which is the right default for a real app.
COPY . .
# @lumo/shared ships .d.ts from dist and web's `tsc --noEmit` reads them, so the shared
# build is a prerequisite rather than an optimisation.
RUN pnpm --filter @lumo/shared build && pnpm --filter @lumo/web build


FROM nginx:1.29-alpine AS runtime
COPY deploy/nginx/spa.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
