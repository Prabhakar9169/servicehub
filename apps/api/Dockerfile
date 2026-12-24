
FROM node:24-bookworm-slim AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

RUN corepack enable

# Dependencies
FROM base AS deps

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json

RUN pnpm install --frozen-lockfile

# Build
FROM base AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/api/node_modules ./apps/api/node_modules

COPY . .

WORKDIR /app/apps/api

# Build-time placeholder; actual DB URL is supplied at runtime.
ENV DATABASE_URL="postgresql://servicehub:placeholder@localhost:5432/servicehub"

# Generate Prisma Client
RUN pnpm exec prisma generate --config prisma7.config.ts

# Compile NestJS
RUN pnpm run build

# Production
FROM node:24-bookworm-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

# Root dependencies and pnpm virtual store
COPY --from=builder /app/node_modules ./node_modules

# API workspace
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json
COPY --from=builder /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/apps/api/prisma7.config.ts ./apps/api/prisma7.config.ts

EXPOSE 4000

WORKDIR /app/apps/api

CMD ["node", "dist/main.js"]
