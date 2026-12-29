FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json tsconfig.json ./
RUN npm install --no-audit --no-fund --ignore-scripts

COPY src ./src
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app

LABEL org.opencontainers.image.title="@aksa-official/aksa-mcp-server" \
      org.opencontainers.image.description="Official public TypeScript SDK and stdio bridge for the Aksa Model Context Protocol (MCP) server." \
      org.opencontainers.image.source="https://github.com/aksa-official/aksa-mcp-server" \
      org.opencontainers.image.licenses="MIT"

ENV NODE_ENV=production

COPY package.json LICENSE ./
COPY --from=builder /app/dist ./dist

USER node
ENTRYPOINT ["node", "dist/stdio.js"]
