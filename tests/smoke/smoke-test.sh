#!/bin/bash
# =============================================================================
# Smoke Test Script
# GitOps Workshop - PlatformCon 2026
# =============================================================================
# This script performs basic health checks against a deployed service
# Used by ArgoCD PostSync hooks and Argo Rollouts AnalysisTemplates
# =============================================================================

set -e

# Configuration
BASE_URL="${BASE_URL:-http://localhost:3000}"
TIMEOUT="${TIMEOUT:-5}"
RETRIES="${RETRIES:-3}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counters
PASSED=0
FAILED=0

# =============================================================================
# Helper Functions
# =============================================================================

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_endpoint() {
    local name="$1"
    local endpoint="$2"
    local expected_status="${3:-200}"
    local expected_body="$4"
    
    log_info "Testing: $name ($endpoint)"
    
    local attempt=1
    while [ $attempt -le $RETRIES ]; do
        local response
        local status
        
        response=$(curl -s -w "\n%{http_code}" --max-time "$TIMEOUT" "${BASE_URL}${endpoint}" 2>/dev/null) || true
        status=$(echo "$response" | tail -n1)
        body=$(echo "$response" | sed '$d')
        
        if [ "$status" == "$expected_status" ]; then
            if [ -n "$expected_body" ]; then
                if echo "$body" | grep -q "$expected_body"; then
                    log_info "  ✓ Status: $status, Body contains: $expected_body"
                    ((PASSED++))
                    return 0
                else
                    log_error "  ✗ Expected body to contain: $expected_body"
                    log_error "    Actual body: $body"
                fi
            else
                log_info "  ✓ Status: $status"
                ((PASSED++))
                return 0
            fi
        else
            log_warn "  Attempt $attempt/$RETRIES: Got status $status, expected $expected_status"
        fi
        
        ((attempt++))
        [ $attempt -le $RETRIES ] && sleep 2
    done
    
    log_error "  ✗ Failed after $RETRIES attempts"
    ((FAILED++))
    return 1
}

# =============================================================================
# Smoke Tests
# =============================================================================

echo "=============================================="
echo "  Smoke Tests - Demo API"
echo "  Target: $BASE_URL"
echo "=============================================="
echo ""

# Test 1: Health Check
check_endpoint "Health Check" "/health" 200 "healthy"

# Test 2: Readiness Check
check_endpoint "Readiness Check" "/health/ready" 200 "ready"

# Test 3: Detailed Health
check_endpoint "Detailed Health" "/health/detailed" 200 "healthy"

# Test 4: Root Endpoint
check_endpoint "Root Endpoint" "/" 200 "Demo API"

# Test 5: Items List
check_endpoint "Items API" "/api/items" 200 "items"

# Test 6: Metrics Endpoint
check_endpoint "Metrics" "/metrics" 200 "http_requests_total"

# Test 7: 404 Handling
check_endpoint "404 Handler" "/nonexistent" 404 "Not Found"

# =============================================================================
# Summary
# =============================================================================

echo ""
echo "=============================================="
echo "  Results"
echo "=============================================="
echo -e "  ${GREEN}Passed:${NC} $PASSED"
echo -e "  ${RED}Failed:${NC} $FAILED"
echo "=============================================="

if [ $FAILED -gt 0 ]; then
    log_error "Smoke tests failed!"
    exit 1
else
    log_info "All smoke tests passed!"
    exit 0
fi

