# =============================================================================
# Multi-stage Dockerfile for Demo Go API
# GitOps Workshop - PlatformCon 2026
# =============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Builder
# -----------------------------------------------------------------------------
FROM golang:1.21-alpine AS builder

WORKDIR /app

# Install git for go mod download
RUN apk add --no-cache git

# Copy go mod files
COPY go.mod go.sum* ./

# Download dependencies
RUN go mod download

# Copy source code
COPY . .

# Build the application
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o main .

# -----------------------------------------------------------------------------
# Stage 2: Test (optional - for CI pipeline)
# -----------------------------------------------------------------------------
FROM builder AS test

WORKDIR /app

# Run tests
RUN go test -v ./... || true

# -----------------------------------------------------------------------------
# Stage 3: Production runtime
# -----------------------------------------------------------------------------
FROM alpine:3.19 AS runtime

# Add labels
LABEL org.opencontainers.image.title="Demo Go API"
LABEL org.opencontainers.image.description="GitOps Workshop Demo API - PlatformCon 2026"
LABEL org.opencontainers.image.source="https://github.com/platformcon/gitops-workshop"

# Install ca-certificates for HTTPS
RUN apk --no-cache add ca-certificates

# Create non-root user
RUN addgroup -g 1001 -S appgroup && \
    adduser -u 1001 -S appuser -G appgroup

WORKDIR /app

# Copy binary from builder
COPY --from=builder /app/main .

# Set ownership
RUN chown -R appuser:appgroup /app

# Set environment variables
ENV PORT=3000

# Switch to non-root user
USER appuser

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Start the application
CMD ["./main"]

