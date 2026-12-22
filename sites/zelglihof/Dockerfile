# Base images are pinned as tag@digest; bump tag and digest together.
FROM node:26-alpine3.24@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5 AS build

WORKDIR /workspace
RUN npm install -g corepack@0.36.0 && corepack enable pnpm

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json ./
RUN pnpm fetch
COPY packages/ packages/
COPY sites/zelglihof/package.json sites/zelglihof/package.json
RUN pnpm install --offline --frozen-lockfile

COPY sites/zelglihof/ sites/zelglihof/
RUN pnpm run build:zelglihof

FROM node:26-alpine3.24@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5
ENV NODE_ENV=production
ENV PORT=8003
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=build /workspace/sites/zelglihof/.output /app/.output
USER app
EXPOSE 8003
ENTRYPOINT ["node", ".output/server/index.mjs"]
