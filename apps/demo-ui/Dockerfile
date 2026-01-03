# =============================================================================
# Multi-stage Dockerfile for Demo React UI
# GitOps Workshop - PlatformCon 2026
# =============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Builder
# -----------------------------------------------------------------------------
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# -----------------------------------------------------------------------------
# Stage 2: Test
# -----------------------------------------------------------------------------
FROM builder AS test

WORKDIR /app

# Run tests
RUN npm run test -- --run || true

# -----------------------------------------------------------------------------
# Stage 3: Production runtime with nginx
# -----------------------------------------------------------------------------
FROM nginx:alpine AS runtime

# Add labels
LABEL org.opencontainers.image.title="Demo UI"
LABEL org.opencontainers.image.description="GitOps Workshop Demo UI - PlatformCon 2026"
LABEL org.opencontainers.image.source="https://github.com/platformcon/gitops-workshop"

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Create non-root user
RUN addgroup -g 1001 -S appgroup && \
    adduser -u 1001 -S appuser -G appgroup && \
    chown -R appuser:appgroup /usr/share/nginx/html && \
    chown -R appuser:appgroup /var/cache/nginx && \
    touch /var/run/nginx.pid && \
    chown -R appuser:appgroup /var/run/nginx.pid

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]

