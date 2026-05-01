# =============================================================================
# Stage 1: Builder — install ALL dependencies (including devDependencies)
# =============================================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files first for better layer caching
COPY package.json package-lock.json* ./

# Install all dependencies (dev + prod) for build/test stages
RUN npm ci

# Copy source code
COPY . .

# Run lint & tests inside the build stage (fail fast)
RUN npm run lint
RUN npm test

# =============================================================================
# Stage 2: Production — lean runtime image
# =============================================================================
FROM node:20-alpine AS production

# Security: run as non-root user
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup

WORKDIR /app

# Copy package files and install production dependencies only
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy application source (no tests, no dev configs)
COPY src/ ./src/

# Set ownership to non-root user
RUN chown -R appuser:appgroup /app
USER appuser

# Environment
ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

# Health check — used by Docker and orchestrators
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

CMD ["node", "src/server.js"]
