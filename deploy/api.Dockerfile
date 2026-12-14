#
# One image serves the API and the migration job: `prisma db migrate` needs the CLI, the
# contract and migrations/, and shipping them here is cheaper than a second image that
# exists for one command.
#
# Debian slim, not alpine: argon2 is the only native module and its prebuild is a glibc
# build (`prebuilds/linux-x64/argon2.glibc.node`), so nothing is compiled and no toolchain
# ships in the image. The dev dependencies stay in the runtime stage because of the Prisma
# CLI — if the image size starts to hurt, split a `migrate` target off rather than delete it.

FROM node:24-slim AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
# Pinned to the version in package.json (`packageManager`). corepack is gone from Node
# 25 onward, and a starter should not hand that surprise to every project made from it.
RUN npm install -g pnpm@12.16.1
WORKDIR /app

FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm install --frozen-lockfile --ignore-scripts

FROM deps AS build
COPY . .
# `--ignore-scripts` above kept the install layer cacheable; this runs the skipped
# scripts. For argon2 that is `node-gyp-build` picking `argon2.glibc.node` off the
# prebuilds directory — no compiler involved.
RUN pnpm rebuild && pnpm --filter @lumo/shared build && pnpm --filter @lumo/api build

FROM base AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api ./apps/api
COPY --from=build /app/packages/shared ./packages/shared
# prisma.config.ts resolves ./src/prisma/contract.prisma and ./migrations from the package
# root, which is why the working directory is the package and not /app.
WORKDIR /app/apps/api
EXPOSE 3000
CMD ["node", "dist/main.js"]
