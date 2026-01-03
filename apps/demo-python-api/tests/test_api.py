"""
Tests for Demo Python API
GitOps Workshop - PlatformCon 2026
"""

import pytest
from fastapi.testclient import TestClient
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import app

client = TestClient(app)


class TestHealth:
    """Health endpoint tests"""

    def test_health_returns_healthy(self):
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "timestamp" in data

    def test_ready_returns_ready(self):
        response = client.get("/health/ready")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ready"

    def test_detailed_health(self):
        response = client.get("/health/detailed")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "checks" in data


class TestRoot:
    """Root endpoint tests"""

    def test_root_returns_api_info(self):
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "Demo Python API"
        assert data["language"] == "Python"
        assert "endpoints" in data


class TestItems:
    """Items API tests"""

    def test_list_items(self):
        response = client.get("/api/items")
        assert response.status_code == 200
        data = response.json()
        assert "count" in data
        assert "items" in data
        assert isinstance(data["items"], list)

    def test_create_item(self):
        response = client.post(
            "/api/items",
            json={"name": "Test Item", "description": "Test Description"}
        )
        assert response.status_code == 201
        data = response.json()
        assert "id" in data
        assert data["name"] == "Test Item"

    def test_create_item_without_name_fails(self):
        response = client.post(
            "/api/items",
            json={"description": "No name"}
        )
        assert response.status_code == 422  # Validation error

    def test_get_nonexistent_item_returns_404(self):
        response = client.get("/api/items/nonexistent")
        assert response.status_code == 404


class TestMetrics:
    """Metrics endpoint tests"""

    def test_metrics_returns_prometheus_format(self):
        response = client.get("/metrics")
        assert response.status_code == 200
        # Check for Prometheus metric format
        assert "http_requests_total" in response.text or "items_total" in response.text

