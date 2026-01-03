# =============================================================================
# Multi-stage Dockerfile for Demo Java API
# GitOps Workshop - PlatformCon 2026
# =============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Builder
# -----------------------------------------------------------------------------
FROM eclipse-temurin:21-jdk-alpine AS builder

WORKDIR /app

# Copy Maven files
COPY pom.xml .
COPY src ./src

# Install Maven and build
RUN apk add --no-cache maven && \
    mvn clean package -DskipTests

# -----------------------------------------------------------------------------
# Stage 2: Test
# -----------------------------------------------------------------------------
FROM builder AS test

WORKDIR /app

# Run tests
RUN mvn test || true

# -----------------------------------------------------------------------------
# Stage 3: Production runtime
# -----------------------------------------------------------------------------
FROM eclipse-temurin:21-jre-alpine AS runtime

# Add labels
LABEL org.opencontainers.image.title="Demo Java API"
LABEL org.opencontainers.image.description="GitOps Workshop Demo API - PlatformCon 2026"
LABEL org.opencontainers.image.source="https://github.com/platformcon/gitops-workshop"

# Create non-root user
RUN addgroup -g 1001 -S appgroup && \
    adduser -u 1001 -S appuser -G appgroup

WORKDIR /app

# Copy JAR from builder
COPY --from=builder /app/target/*.jar app.jar

# Set ownership
RUN chown -R appuser:appgroup /app

# Set environment variables
ENV PORT=3000
ENV JAVA_OPTS="-Xmx256m -Xms128m"

# Switch to non-root user
USER appuser

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=30s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Start the application
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]

