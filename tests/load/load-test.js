/**
 * Load Test Script using k6
 * GitOps Workshop - PlatformCon 2026
 * 
 * Run with: k6 run load-test.js
 * 
 * This script simulates realistic load patterns and verifies
 * that the service meets performance requirements.
 */

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// =============================================================================
// Configuration
// =============================================================================

const BASE_URL = __ENV.K6_BASE_URL || __ENV.K6_STAGING_URL || 'http://localhost:3000';

// Custom metrics
const errorRate = new Rate('errors');
const healthCheckDuration = new Trend('health_check_duration');
const itemsApiDuration = new Trend('items_api_duration');
const itemsCreated = new Counter('items_created');

// =============================================================================
// Test Options
// =============================================================================

export const options = {
  // Scenarios define the load pattern
  scenarios: {
    // Smoke test - quick validation
    smoke: {
      executor: 'constant-vus',
      vus: 1,
      duration: '10s',
      startTime: '0s',
      tags: { scenario: 'smoke' },
    },
    // Load test - normal traffic
    load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 10 },  // Ramp up
        { duration: '1m', target: 10 },   // Steady state
        { duration: '30s', target: 20 },  // Peak load
        { duration: '1m', target: 20 },   // Sustain peak
        { duration: '30s', target: 0 },   // Ramp down
      ],
      startTime: '15s',
      tags: { scenario: 'load' },
    },
    // Spike test - sudden traffic spike
    spike: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '10s', target: 50 },  // Spike
        { duration: '30s', target: 50 },  // Hold
        { duration: '10s', target: 0 },   // Drop
      ],
      startTime: '4m',
      tags: { scenario: 'spike' },
    },
  },

  // Thresholds - test fails if these are not met
  thresholds: {
    // HTTP request duration
    http_req_duration: [
      'p(95)<500',  // 95% of requests under 500ms
      'p(99)<1000', // 99% of requests under 1s
    ],
    
    // Error rate
    http_req_failed: ['rate<0.01'],  // Less than 1% errors
    
    // Custom metrics
    errors: ['rate<0.05'],           // Less than 5% errors
    health_check_duration: ['avg<100', 'p(95)<200'],
    items_api_duration: ['avg<300', 'p(95)<500'],
  },
};

// =============================================================================
// Setup
// =============================================================================

export function setup() {
  console.log(`Running load tests against: ${BASE_URL}`);
  
  // Verify API is available
  const res = http.get(`${BASE_URL}/health`);
  if (res.status !== 200) {
    throw new Error(`API not available at ${BASE_URL}`);
  }
  
  return {
    baseUrl: BASE_URL,
    startTime: new Date().toISOString(),
  };
}

// =============================================================================
// Test Scenarios
// =============================================================================

export default function (data) {
  const baseUrl = data.baseUrl;

  group('Health Checks', () => {
    // Liveness probe
    const healthRes = http.get(`${baseUrl}/health`);
    healthCheckDuration.add(healthRes.timings.duration);
    
    const healthCheck = check(healthRes, {
      'health status is 200': (r) => r.status === 200,
      'health response is healthy': (r) => {
        try {
          return JSON.parse(r.body).status === 'healthy';
        } catch {
          return false;
        }
      },
    });
    errorRate.add(!healthCheck);

    // Readiness probe
    const readyRes = http.get(`${baseUrl}/health/ready`);
    check(readyRes, {
      'ready status is 200': (r) => r.status === 200,
    });
  });

  group('Items API', () => {
    // Get all items
    const listRes = http.get(`${baseUrl}/api/items`);
    itemsApiDuration.add(listRes.timings.duration);
    
    const listCheck = check(listRes, {
      'list items status is 200': (r) => r.status === 200,
      'list items returns array': (r) => {
        try {
          return Array.isArray(JSON.parse(r.body).items);
        } catch {
          return false;
        }
      },
    });
    errorRate.add(!listCheck);

    // Create an item (10% of requests)
    if (Math.random() < 0.1) {
      const createRes = http.post(
        `${baseUrl}/api/items`,
        JSON.stringify({
          name: `Load Test Item ${Date.now()}`,
          description: 'Created during load testing',
        }),
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
      
      const createCheck = check(createRes, {
        'create item status is 201': (r) => r.status === 201,
        'create item returns id': (r) => {
          try {
            return JSON.parse(r.body).id !== undefined;
          } catch {
            return false;
          }
        },
      });
      
      if (createCheck) {
        itemsCreated.add(1);
        
        // Cleanup: Delete the created item
        try {
          const itemId = JSON.parse(createRes.body).id;
          http.del(`${baseUrl}/api/items/${itemId}`);
        } catch {
          // Ignore cleanup errors
        }
      }
      errorRate.add(!createCheck);
    }
  });

  group('Root Endpoint', () => {
    const rootRes = http.get(`${baseUrl}/`);
    
    check(rootRes, {
      'root status is 200': (r) => r.status === 200,
      'root returns API name': (r) => {
        try {
          return JSON.parse(r.body).name === 'Demo API';
        } catch {
          return false;
        }
      },
    });
  });

  // Simulate user think time
  sleep(Math.random() * 2 + 0.5); // 0.5-2.5 seconds
}

// =============================================================================
// Teardown
// =============================================================================

export function teardown(data) {
  console.log(`Load tests completed.`);
  console.log(`Started at: ${data.startTime}`);
  console.log(`Ended at: ${new Date().toISOString()}`);
}

// =============================================================================
// Handle Summary
// =============================================================================

export function handleSummary(data) {
  return {
    'stdout': textSummary(data, { indent: ' ', enableColors: true }),
    'results.json': JSON.stringify(data, null, 2),
  };
}

function textSummary(data, options = {}) {
  const { metrics, root_group } = data;
  const lines = [];
  
  lines.push('');
  lines.push('='.repeat(60));
  lines.push('  LOAD TEST SUMMARY');
  lines.push('='.repeat(60));
  lines.push('');
  
  // Key metrics
  if (metrics.http_req_duration) {
    lines.push(`  HTTP Request Duration:`);
    lines.push(`    avg: ${metrics.http_req_duration.values.avg.toFixed(2)}ms`);
    lines.push(`    p95: ${metrics.http_req_duration.values['p(95)'].toFixed(2)}ms`);
    lines.push(`    p99: ${metrics.http_req_duration.values['p(99)'].toFixed(2)}ms`);
  }
  
  if (metrics.http_reqs) {
    lines.push(`  Total Requests: ${metrics.http_reqs.values.count}`);
    lines.push(`  Requests/sec: ${metrics.http_reqs.values.rate.toFixed(2)}`);
  }
  
  if (metrics.http_req_failed) {
    const failRate = (metrics.http_req_failed.values.rate * 100).toFixed(2);
    lines.push(`  Error Rate: ${failRate}%`);
  }
  
  lines.push('');
  lines.push('='.repeat(60));
  
  // Thresholds
  lines.push('  THRESHOLDS:');
  for (const [name, threshold] of Object.entries(data.thresholds || {})) {
    const status = threshold.ok ? '✓ PASS' : '✗ FAIL';
    lines.push(`    ${name}: ${status}`);
  }
  
  lines.push('='.repeat(60));
  lines.push('');
  
  return lines.join('\n');
}

