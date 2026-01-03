package com.platformcon.demo.model;

/**
 * Item request model for create/update operations
 */
public class ItemRequest {
    private String name;
    private String description;

    public ItemRequest() {}

    public ItemRequest(String name, String description) {
        this.name = name;
        this.description = description;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}

