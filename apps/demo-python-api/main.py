"""
Demo Python API - Unified GitOps Platform
PlatformCon 2026

A FastAPI application demonstrating unified platform engineering patterns
with test automation-driven quality gates.
"""

from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import uuid
import os

app = FastAPI(
    title="Demo Python API",
    description="Unified GitOps Platform - PlatformCon 2026",
    version="1.0.0"
)

# In-memory data store
items: dict = {
    "item-1": {"id": "item-1", "name": "Sample Item 1", "description": "First sample item", "created_at": datetime.now().isoformat()},
    "item-2": {"id": "item-2", "name": "Sample Item 2", "description": "Second sample item", "created_at": datetime.now().isoformat()}
}

# Readiness state
is_ready = True


class Item(BaseModel):
    name: str
    description: Optional[str] = ""


class ItemResponse(BaseModel):
    id: str
    name: str
    description: str
    created_at: str
    updated_at: Optional[str] = None


# =============================================================================
# Health Endpoints
# =============================================================================

@app.get("/health")
async def health():
    """Liveness probe - returns healthy if the process is running"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "version": os.getenv("APP_VERSION", "1.0.0")
    }


@app.get("/health/ready")
async def readiness():
    """Readiness probe - returns ready if the service can accept traffic"""
    if is_ready:
        return {
            "status": "ready",
            "timestamp": datetime.now().isoformat()
        }
    else:
        return JSONResponse(
            status_code=503,
            content={"status": "not ready", "timestamp": datetime.now().isoformat()}
        )


@app.get("/health/detailed")
async def detailed_health():
    """Detailed health check with dependency status"""
    import sys
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "version": os.getenv("APP_VERSION", "1.0.0"),
        "environment": os.getenv("ENVIRONMENT", "development"),
        "python_version": sys.version,
        "checks": {
            "memory": {"status": "pass"},
            "database": {"status": "pass"}  # Mock check
        }
    }


@app.post("/health/ready/toggle")
async def toggle_readiness():
    """Toggle readiness status (for demo purposes)"""
    global is_ready
    is_ready = not is_ready
    return {
        "status": "ready" if is_ready else "not ready",
        "message": f"Readiness toggled to {is_ready}"
    }


# =============================================================================
# Root Endpoint
# =============================================================================

@app.get("/")
async def root():
    """API information"""
    return {
        "name": "Demo Python API",
        "version": "1.0.0",
        "description": "Unified GitOps Platform - PlatformCon 2026",
        "platform": "api",
        "language": "Python",
        "framework": "FastAPI",
        "endpoints": {
            "health": "/health",
            "ready": "/health/ready",
            "metrics": "/metrics",
            "items": "/api/items"
        }
    }


# =============================================================================
# Items API
# =============================================================================

@app.get("/api/items")
async def list_items():
    """List all items"""
    return {
        "count": len(items),
        "items": list(items.values())
    }


@app.get("/api/items/{item_id}")
async def get_item(item_id: str):
    """Get item by ID"""
    if item_id not in items:
        raise HTTPException(status_code=404, detail=f"Item with id '{item_id}' not found")
    return items[item_id]


@app.post("/api/items", status_code=201)
async def create_item(item: Item):
    """Create a new item"""
    item_id = f"item-{str(uuid.uuid4())[:8]}"
    new_item = {
        "id": item_id,
        "name": item.name,
        "description": item.description or "",
        "created_at": datetime.now().isoformat()
    }
    items[item_id] = new_item
    return new_item


@app.put("/api/items/{item_id}")
async def update_item(item_id: str, item: Item):
    """Update an existing item"""
    if item_id not in items:
        raise HTTPException(status_code=404, detail=f"Item with id '{item_id}' not found")
    
    existing = items[item_id]
    updated = {
        **existing,
        "name": item.name or existing["name"],
        "description": item.description if item.description is not None else existing["description"],
        "updated_at": datetime.now().isoformat()
    }
    items[item_id] = updated
    return updated


@app.delete("/api/items/{item_id}", status_code=204)
async def delete_item(item_id: str):
    """Delete an item"""
    if item_id not in items:
        raise HTTPException(status_code=404, detail=f"Item with id '{item_id}' not found")
    del items[item_id]
    return None


# =============================================================================
# Metrics Endpoint (Prometheus format)
# =============================================================================

@app.get("/metrics")
async def metrics():
    """Prometheus metrics endpoint"""
    metrics_text = f"""# HELP http_requests_total Total HTTP requests
# TYPE http_requests_total counter
http_requests_total{{method="GET",path="/health"}} 1
http_requests_total{{method="GET",path="/api/items"}} 1

# HELP items_total Total number of items
# TYPE items_total gauge
items_total {len(items)}

# HELP app_info Application information
# TYPE app_info gauge
app_info{{version="{os.getenv('APP_VERSION', '1.0.0')}",language="python"}} 1
"""
    return JSONResponse(content=metrics_text, media_type="text/plain")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "3000")))

