# =============================================================================
# Multi-stage Dockerfile for Demo API
# GitOps Workshop - PlatformCon 2026
# =============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Dependencies
# -----------------------------------------------------------------------------
FROM node:20-alpine AS deps

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev for testing)
RUN npm ci

# -----------------------------------------------------------------------------
# Stage 2: Test (optional - for CI pipeline)
# -----------------------------------------------------------------------------
FROM deps AS test

WORKDIR /app

# Copy application code
COPY . .

# Run linting and tests
RUN npm run lint
RUN npm run test:coverage

# -----------------------------------------------------------------------------
# Stage 3: Production dependencies only
# -----------------------------------------------------------------------------
FROM node:20-alpine AS prod-deps

WORKDIR /app

COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev && npm cache clean --force

# -----------------------------------------------------------------------------
# Stage 4: Production runtime
# -----------------------------------------------------------------------------
FROM node:20-alpine AS runtime

# Add labels for container metadata
LABEL org.opencontainers.image.title="Demo API"
LABEL org.opencontainers.image.description="GitOps Workshop Demo API - PlatformCon 2026"
LABEL org.opencontainers.image.source="https://github.com/platformcon/gitops-workshop"

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

# Copy production dependencies
COPY --from=prod-deps /app/node_modules ./node_modules

# Copy application code
COPY --chown=nodejs:nodejs src/ ./src/
COPY --chown=nodejs:nodejs package.json ./

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Start the application
CMD ["node", "src/index.js"]

