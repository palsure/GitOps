package com.platformcon.demo.controller;

import com.platformcon.demo.model.Item;
import com.platformcon.demo.model.ItemRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Items API endpoints
 */
@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final Map<String, Item> items = new ConcurrentHashMap<>();

    public ItemController() {
        // Seed initial data
        String now = Instant.now().toString();
        items.put("item-1", new Item("item-1", "Sample Item 1", "First sample item", now, null));
        items.put("item-2", new Item("item-2", "Sample Item 2", "Second sample item", now, null));
    }

    /**
     * List all items
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> listItems() {
        Map<String, Object> response = new HashMap<>();
        response.put("count", items.size());
        response.put("items", new ArrayList<>(items.values()));
        return ResponseEntity.ok(response);
    }

    /**
     * Get item by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getItem(@PathVariable String id) {
        Item item = items.get(id);
        if (item == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "error", "Not Found",
                    "message", "Item with id '" + id + "' not found"
                ));
        }
        return ResponseEntity.ok(item);
    }

    /**
     * Create a new item
     */
    @PostMapping
    public ResponseEntity<?> createItem(@RequestBody ItemRequest request) {
        if (request.getName() == null || request.getName().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of(
                    "error", "Bad Request",
                    "message", "Name is required"
                ));
        }

        String id = "item-" + UUID.randomUUID().toString().substring(0, 8);
        Item item = new Item(
            id,
            request.getName(),
            request.getDescription() != null ? request.getDescription() : "",
            Instant.now().toString(),
            null
        );
        items.put(id, item);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(item);
    }

    /**
     * Update an existing item
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateItem(@PathVariable String id, @RequestBody ItemRequest request) {
        Item existing = items.get(id);
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "error", "Not Found",
                    "message", "Item with id '" + id + "' not found"
                ));
        }

        Item updated = new Item(
            existing.getId(),
            request.getName() != null ? request.getName() : existing.getName(),
            request.getDescription() != null ? request.getDescription() : existing.getDescription(),
            existing.getCreatedAt(),
            Instant.now().toString()
        );
        items.put(id, updated);
        
        return ResponseEntity.ok(updated);
    }

    /**
     * Delete an item
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteItem(@PathVariable String id) {
        if (!items.containsKey(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "error", "Not Found",
                    "message", "Item with id '" + id + "' not found"
                ));
        }
        items.remove(id);
        return ResponseEntity.noContent().build();
    }
}

