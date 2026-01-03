package com.platformcon.demo.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

/**
 * Root endpoint providing API information
 */
@RestController
public class RootController {

    @GetMapping("/")
    public ResponseEntity<Map<String, Object>> root() {
        Map<String, Object> response = new HashMap<>();
        response.put("name", "Demo Java API");
        response.put("version", "1.0.0");
        response.put("description", "Unified GitOps Platform - PlatformCon 2026");
        response.put("platform", "api");
        response.put("language", "Java");
        response.put("framework", "Spring Boot");
        
        Map<String, String> endpoints = new HashMap<>();
        endpoints.put("health", "/health");
        endpoints.put("ready", "/health/ready");
        endpoints.put("metrics", "/actuator/prometheus");
        endpoints.put("items", "/api/items");
        response.put("endpoints", endpoints);
        
        return ResponseEntity.ok(response);
    }
}

