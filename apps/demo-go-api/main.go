// Demo Go API - Unified GitOps Platform
// PlatformCon 2026
//
// A Go API demonstrating unified platform engineering patterns
// with test automation-driven quality gates.

package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"sync"
	"time"

	"github.com/google/uuid"
)

// Item represents an item in the store
type Item struct {
	ID          string  `json:"id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	CreatedAt   string  `json:"created_at"`
	UpdatedAt   *string `json:"updated_at,omitempty"`
}

// ItemRequest represents the request body for creating/updating items
type ItemRequest struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

// HealthResponse represents the health check response
type HealthResponse struct {
	Status    string `json:"status"`
	Timestamp string `json:"timestamp"`
	Version   string `json:"version,omitempty"`
}

// APIInfo represents the root endpoint response
type APIInfo struct {
	Name        string            `json:"name"`
	Version     string            `json:"version"`
	Description string            `json:"description"`
	Language    string            `json:"language"`
	Framework   string            `json:"framework"`
	Endpoints   map[string]string `json:"endpoints"`
}

// ItemsResponse represents the list items response
type ItemsResponse struct {
	Count int    `json:"count"`
	Items []Item `json:"items"`
}

// ErrorResponse represents an error response
type ErrorResponse struct {
	Error   string `json:"error"`
	Message string `json:"message"`
}

var (
	items   = make(map[string]Item)
	mutex   = &sync.RWMutex{}
	isReady = true
)

func init() {
	// Seed some initial data
	now := time.Now().Format(time.RFC3339)
	items["item-1"] = Item{
		ID:          "item-1",
		Name:        "Sample Item 1",
		Description: "First sample item",
		CreatedAt:   now,
	}
	items["item-2"] = Item{
		ID:          "item-2",
		Name:        "Sample Item 2",
		Description: "Second sample item",
		CreatedAt:   now,
	}
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}

	// Routes
	http.HandleFunc("/", rootHandler)
	http.HandleFunc("/health", healthHandler)
	http.HandleFunc("/health/ready", readinessHandler)
	http.HandleFunc("/health/detailed", detailedHealthHandler)
	http.HandleFunc("/health/ready/toggle", toggleReadinessHandler)
	http.HandleFunc("/metrics", metricsHandler)
	http.HandleFunc("/api/items", itemsHandler)
	http.HandleFunc("/api/items/", itemHandler)

	log.Printf("Demo Go API server started on port %s", port)
	log.Printf("Health check: http://localhost:%s/health", port)
	log.Fatal(http.ListenAndServe(":"+port, nil))
}

// =============================================================================
// Health Endpoints
// =============================================================================

func healthHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	response := HealthResponse{
		Status:    "healthy",
		Timestamp: time.Now().Format(time.RFC3339),
		Version:   getEnv("APP_VERSION", "1.0.0"),
	}
	jsonResponse(w, http.StatusOK, response)
}

func readinessHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	if isReady {
		response := HealthResponse{
			Status:    "ready",
			Timestamp: time.Now().Format(time.RFC3339),
		}
		jsonResponse(w, http.StatusOK, response)
	} else {
		response := HealthResponse{
			Status:    "not ready",
			Timestamp: time.Now().Format(time.RFC3339),
		}
		jsonResponse(w, http.StatusServiceUnavailable, response)
	}
}

func detailedHealthHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	response := map[string]interface{}{
		"status":      "healthy",
		"timestamp":   time.Now().Format(time.RFC3339),
		"version":     getEnv("APP_VERSION", "1.0.0"),
		"environment": getEnv("ENVIRONMENT", "development"),
		"go_version":  "1.21",
		"checks": map[string]interface{}{
			"memory":   map[string]string{"status": "pass"},
			"database": map[string]string{"status": "pass"},
		},
	}
	jsonResponse(w, http.StatusOK, response)
}

func toggleReadinessHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	isReady = !isReady
	status := "not ready"
	if isReady {
		status = "ready"
	}

	response := map[string]string{
		"status":  status,
		"message": fmt.Sprintf("Readiness toggled to %v", isReady),
	}
	jsonResponse(w, http.StatusOK, response)
}

// =============================================================================
// Root Endpoint
// =============================================================================

func rootHandler(w http.ResponseWriter, r *http.Request) {
	if r.URL.Path != "/" {
		http.NotFound(w, r)
		return
	}

	response := map[string]interface{}{
		"name":        "Demo Go API",
		"version":     "1.0.0",
		"description": "Unified GitOps Platform - PlatformCon 2026",
		"platform":    "api",
		"language":    "Go",
		"framework":   "net/http",
		"endpoints": map[string]string{
			"health":  "/health",
			"ready":   "/health/ready",
			"metrics": "/metrics",
			"items":   "/api/items",
		},
	}
	jsonResponse(w, http.StatusOK, response)
}

// =============================================================================
// Items API
// =============================================================================

func itemsHandler(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		listItems(w, r)
	case http.MethodPost:
		createItem(w, r)
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

func itemHandler(w http.ResponseWriter, r *http.Request) {
	id := r.URL.Path[len("/api/items/"):]
	if id == "" {
		http.Error(w, "Item ID required", http.StatusBadRequest)
		return
	}

	switch r.Method {
	case http.MethodGet:
		getItem(w, r, id)
	case http.MethodPut:
		updateItem(w, r, id)
	case http.MethodDelete:
		deleteItem(w, r, id)
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

func listItems(w http.ResponseWriter, r *http.Request) {
	mutex.RLock()
	defer mutex.RUnlock()

	itemList := make([]Item, 0, len(items))
	for _, item := range items {
		itemList = append(itemList, item)
	}

	response := ItemsResponse{
		Count: len(itemList),
		Items: itemList,
	}
	jsonResponse(w, http.StatusOK, response)
}

func getItem(w http.ResponseWriter, r *http.Request, id string) {
	mutex.RLock()
	defer mutex.RUnlock()

	item, exists := items[id]
	if !exists {
		jsonResponse(w, http.StatusNotFound, ErrorResponse{
			Error:   "Not Found",
			Message: fmt.Sprintf("Item with id '%s' not found", id),
		})
		return
	}
	jsonResponse(w, http.StatusOK, item)
}

func createItem(w http.ResponseWriter, r *http.Request) {
	var req ItemRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		jsonResponse(w, http.StatusBadRequest, ErrorResponse{
			Error:   "Bad Request",
			Message: "Invalid JSON",
		})
		return
	}

	if req.Name == "" {
		jsonResponse(w, http.StatusBadRequest, ErrorResponse{
			Error:   "Bad Request",
			Message: "Name is required",
		})
		return
	}

	mutex.Lock()
	defer mutex.Unlock()

	id := fmt.Sprintf("item-%s", uuid.New().String()[:8])
	item := Item{
		ID:          id,
		Name:        req.Name,
		Description: req.Description,
		CreatedAt:   time.Now().Format(time.RFC3339),
	}
	items[id] = item

	jsonResponse(w, http.StatusCreated, item)
}

func updateItem(w http.ResponseWriter, r *http.Request, id string) {
	mutex.Lock()
	defer mutex.Unlock()

	item, exists := items[id]
	if !exists {
		jsonResponse(w, http.StatusNotFound, ErrorResponse{
			Error:   "Not Found",
			Message: fmt.Sprintf("Item with id '%s' not found", id),
		})
		return
	}

	var req ItemRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		jsonResponse(w, http.StatusBadRequest, ErrorResponse{
			Error:   "Bad Request",
			Message: "Invalid JSON",
		})
		return
	}

	if req.Name != "" {
		item.Name = req.Name
	}
	item.Description = req.Description
	now := time.Now().Format(time.RFC3339)
	item.UpdatedAt = &now
	items[id] = item

	jsonResponse(w, http.StatusOK, item)
}

func deleteItem(w http.ResponseWriter, r *http.Request, id string) {
	mutex.Lock()
	defer mutex.Unlock()

	if _, exists := items[id]; !exists {
		jsonResponse(w, http.StatusNotFound, ErrorResponse{
			Error:   "Not Found",
			Message: fmt.Sprintf("Item with id '%s' not found", id),
		})
		return
	}

	delete(items, id)
	w.WriteHeader(http.StatusNoContent)
}

// =============================================================================
// Metrics Endpoint
// =============================================================================

func metricsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	mutex.RLock()
	itemCount := len(items)
	mutex.RUnlock()

	metrics := fmt.Sprintf(`# HELP http_requests_total Total HTTP requests
# TYPE http_requests_total counter
http_requests_total{method="GET",path="/health"} 1
http_requests_total{method="GET",path="/api/items"} 1

# HELP items_total Total number of items
# TYPE items_total gauge
items_total %d

# HELP app_info Application information
# TYPE app_info gauge
app_info{version="%s",language="go"} 1
`, itemCount, getEnv("APP_VERSION", "1.0.0"))

	w.Header().Set("Content-Type", "text/plain")
	w.Write([]byte(metrics))
}

// =============================================================================
// Helpers
// =============================================================================

func jsonResponse(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return fallback
}

