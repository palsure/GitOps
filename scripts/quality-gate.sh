#!/bin/bash
# =============================================================================
# Quality Gate Decision Script
# GitOps Workshop - PlatformCon 2026
# =============================================================================
# This script makes promotion decisions based on various quality signals.
# Used to determine if a deployment should proceed to the next environment.
# =============================================================================

set -e

# Configuration
ENVIRONMENT="${1:-dev}"
IMAGE_TAG="${2:-latest}"

# Thresholds
MIN_TEST_COVERAGE=80
MAX_ERROR_RATE=0.05
MAX_P95_LATENCY_MS=500
MIN_UPTIME_MINUTES=30

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# =============================================================================
# Helper Functions
# =============================================================================

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[PASS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[FAIL]${NC} $1"
}

# =============================================================================
# Quality Checks
# =============================================================================

check_test_coverage() {
    log_info "Checking test coverage..."
    
    # In a real scenario, this would query a coverage service
    # For demo purposes, we'll simulate a check
    local coverage="${TEST_COVERAGE:-85}"
    
    if [ "$coverage" -ge "$MIN_TEST_COVERAGE" ]; then
        log_success "Test coverage: ${coverage}% (minimum: ${MIN_TEST_COVERAGE}%)"
        return 0
    else
        log_error "Test coverage: ${coverage}% (minimum: ${MIN_TEST_COVERAGE}%)"
        return 1
    fi
}

check_error_rate() {
    log_info "Checking error rate..."
    
    # In a real scenario, this would query Prometheus
    # For demo, simulate the check
    local error_rate="${ERROR_RATE:-0.01}"
    
    if (( $(echo "$error_rate < $MAX_ERROR_RATE" | bc -l) )); then
        log_success "Error rate: ${error_rate} (maximum: ${MAX_ERROR_RATE})"
        return 0
    else
        log_error "Error rate: ${error_rate} (maximum: ${MAX_ERROR_RATE})"
        return 1
    fi
}

check_latency() {
    log_info "Checking P95 latency..."
    
    local latency="${P95_LATENCY_MS:-250}"
    
    if [ "$latency" -le "$MAX_P95_LATENCY_MS" ]; then
        log_success "P95 latency: ${latency}ms (maximum: ${MAX_P95_LATENCY_MS}ms)"
        return 0
    else
        log_error "P95 latency: ${latency}ms (maximum: ${MAX_P95_LATENCY_MS}ms)"
        return 1
    fi
}

check_uptime() {
    log_info "Checking deployment uptime..."
    
    local uptime="${DEPLOYMENT_UPTIME_MINUTES:-60}"
    
    if [ "$uptime" -ge "$MIN_UPTIME_MINUTES" ]; then
        log_success "Deployment uptime: ${uptime} minutes (minimum: ${MIN_UPTIME_MINUTES} minutes)"
        return 0
    else
        log_warning "Deployment uptime: ${uptime} minutes (minimum: ${MIN_UPTIME_MINUTES} minutes)"
        log_warning "Consider waiting longer before promotion"
        return 0  # Warning only, not a blocker
    fi
}

check_security_scan() {
    log_info "Checking security scan results..."
    
    local critical_vulns="${CRITICAL_VULNERABILITIES:-0}"
    local high_vulns="${HIGH_VULNERABILITIES:-0}"
    
    if [ "$critical_vulns" -eq 0 ] && [ "$high_vulns" -eq 0 ]; then
        log_success "No critical or high vulnerabilities found"
        return 0
    elif [ "$critical_vulns" -eq 0 ]; then
        log_warning "Found ${high_vulns} high severity vulnerabilities"
        return 0  # Warning only for high
    else
        log_error "Found ${critical_vulns} critical vulnerabilities"
        return 1
    fi
}

check_smoke_tests() {
    log_info "Running smoke tests..."
    
    if [ -f "./tests/smoke/smoke-test.sh" ]; then
        if ./tests/smoke/smoke-test.sh; then
            log_success "Smoke tests passed"
            return 0
        else
            log_error "Smoke tests failed"
            return 1
        fi
    else
        log_warning "Smoke test script not found, skipping..."
        return 0
    fi
}

# =============================================================================
# Environment-Specific Checks
# =============================================================================

run_dev_checks() {
    log_info "Running DEV environment quality gates..."
    
    local failed=0
    
    check_test_coverage || ((failed++))
    
    echo ""
    return $failed
}

run_staging_checks() {
    log_info "Running STAGING environment quality gates..."
    
    local failed=0
    
    check_test_coverage || ((failed++))
    check_error_rate || ((failed++))
    check_latency || ((failed++))
    check_security_scan || ((failed++))
    
    echo ""
    return $failed
}

run_production_checks() {
    log_info "Running PRODUCTION environment quality gates..."
    
    local failed=0
    
    check_test_coverage || ((failed++))
    check_error_rate || ((failed++))
    check_latency || ((failed++))
    check_uptime || ((failed++))
    check_security_scan || ((failed++))
    
    echo ""
    return $failed
}

# =============================================================================
# Main
# =============================================================================

echo ""
echo "=============================================="
echo "  Quality Gate Check"
echo "  Environment: $ENVIRONMENT"
echo "  Image Tag: $IMAGE_TAG"
echo "=============================================="
echo ""

case $ENVIRONMENT in
    dev)
        run_dev_checks
        result=$?
        ;;
    staging)
        run_staging_checks
        result=$?
        ;;
    prod|production)
        run_production_checks
        result=$?
        ;;
    *)
        log_error "Unknown environment: $ENVIRONMENT"
        echo "Usage: $0 <dev|staging|prod> <image-tag>"
        exit 1
        ;;
esac

echo "=============================================="
if [ $result -eq 0 ]; then
    log_success "All quality gates passed!"
    echo "  Promotion to $ENVIRONMENT is APPROVED"
    echo "=============================================="
    exit 0
else
    log_error "$result quality gate(s) failed!"
    echo "  Promotion to $ENVIRONMENT is BLOCKED"
    echo "=============================================="
    exit 1
fi

