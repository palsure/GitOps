package com.platformcon.demo.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

/**
 * Health endpoints for Kubernetes probes
 */
@RestController
@RequestMapping("/health")
public class HealthController {

    @Value("${app.version:1.0.0}")
    private String appVersion;

    private static boolean isReady = true;
    private final long startTime = System.currentTimeMillis();

    /**
     * Liveness probe - returns healthy if the process is running
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "healthy");
        response.put("timestamp", Instant.now().toString());
        response.put("uptime", (System.currentTimeMillis() - startTime) / 1000.0);
        response.put("version", appVersion);
        return ResponseEntity.ok(response);
    }

    /**
     * Readiness probe - returns ready if the service can accept traffic
     */
    @GetMapping("/ready")
    public ResponseEntity<Map<String, Object>> readiness() {
        Map<String, Object> response = new HashMap<>();
        response.put("timestamp", Instant.now().toString());
        
        if (isReady) {
            response.put("status", "ready");
            return ResponseEntity.ok(response);
        } else {
            response.put("status", "not ready");
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(response);
        }
    }

    /**
     * Detailed health check with dependency status
     */
    @GetMapping("/detailed")
    public ResponseEntity<Map<String, Object>> detailedHealth() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "healthy");
        response.put("timestamp", Instant.now().toString());
        response.put("version", appVersion);
        response.put("java_version", System.getProperty("java.version"));
        
        Map<String, Object> checks = new HashMap<>();
        checks.put("memory", Map.of("status", "pass", 
            "used", Runtime.getRuntime().totalMemory() - Runtime.getRuntime().freeMemory()));
        checks.put("database", Map.of("status", "pass"));
        response.put("checks", checks);
        
        return ResponseEntity.ok(response);
    }

    /**
     * Toggle readiness status (for demo purposes)
     */
    @PostMapping("/ready/toggle")
    public ResponseEntity<Map<String, Object>> toggleReadiness() {
        isReady = !isReady;
        Map<String, Object> response = new HashMap<>();
        response.put("status", isReady ? "ready" : "not ready");
        response.put("message", "Readiness toggled to " + isReady);
        return ResponseEntity.ok(response);
    }
}

