const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { httpRequestsTotal } = require('./metrics');

// In-memory data store (for demo purposes)
const items = new Map();

// Seed some initial data
items.set('item-1', { id: 'item-1', name: 'Sample Item 1', description: 'First sample item', createdAt: new Date().toISOString() });
items.set('item-2', { id: 'item-2', name: 'Sample Item 2', description: 'Second sample item', createdAt: new Date().toISOString() });

/**
 * GET /api/items - List all items
 */
router.get('/', (req, res) => {
  const allItems = Array.from(items.values());
  res.json({
    count: allItems.length,
    items: allItems
  });
});

/**
 * GET /api/items/:id - Get item by ID
 */
router.get('/:id', (req, res) => {
  const item = items.get(req.params.id);
  
  if (!item) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Item with id '${req.params.id}' not found`
    });
  }
  
  res.json(item);
});

/**
 * POST /api/items - Create new item
 */
router.post('/', (req, res) => {
  const { name, description } = req.body;
  
  if (!name) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Name is required'
    });
  }
  
  const id = `item-${uuidv4().substring(0, 8)}`;
  const item = {
    id,
    name,
    description: description || '',
    createdAt: new Date().toISOString()
  };
  
  items.set(id, item);
  
  res.status(201).json(item);
});

/**
 * PUT /api/items/:id - Update item
 */
router.put('/:id', (req, res) => {
  const item = items.get(req.params.id);
  
  if (!item) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Item with id '${req.params.id}' not found`
    });
  }
  
  const { name, description } = req.body;
  
  const updatedItem = {
    ...item,
    name: name || item.name,
    description: description !== undefined ? description : item.description,
    updatedAt: new Date().toISOString()
  };
  
  items.set(req.params.id, updatedItem);
  
  res.json(updatedItem);
});

/**
 * DELETE /api/items/:id - Delete item
 */
router.delete('/:id', (req, res) => {
  const item = items.get(req.params.id);
  
  if (!item) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Item with id '${req.params.id}' not found`
    });
  }
  
  items.delete(req.params.id);
  
  res.status(204).send();
});

// Export for testing
router.getItems = () => items;
router.clearItems = () => items.clear();
router.seedItems = (data) => {
  items.clear();
  data.forEach(item => items.set(item.id, item));
};

module.exports = router;

