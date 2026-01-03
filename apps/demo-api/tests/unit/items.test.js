const request = require('supertest');
const app = require('../../src/app');
const itemsRouter = require('../../src/routes/items');

describe('Items Routes', () => {
  beforeEach(() => {
    // Reset items to known state before each test
    itemsRouter.seedItems([
      { id: 'test-1', name: 'Test Item 1', description: 'Description 1', createdAt: '2024-01-01T00:00:00Z' },
      { id: 'test-2', name: 'Test Item 2', description: 'Description 2', createdAt: '2024-01-01T00:00:00Z' }
    ]);
  });

  afterAll(() => {
    // Clean up
    itemsRouter.clearItems();
  });

  describe('GET /api/items', () => {
    it('should return all items', async () => {
      const response = await request(app)
        .get('/api/items')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('count', 2);
      expect(response.body).toHaveProperty('items');
      expect(response.body.items).toHaveLength(2);
    });
  });

  describe('GET /api/items/:id', () => {
    it('should return item by id', async () => {
      const response = await request(app)
        .get('/api/items/test-1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id', 'test-1');
      expect(response.body).toHaveProperty('name', 'Test Item 1');
    });

    it('should return 404 for non-existent item', async () => {
      const response = await request(app)
        .get('/api/items/non-existent')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Not Found');
    });
  });

  describe('POST /api/items', () => {
    it('should create a new item', async () => {
      const newItem = {
        name: 'New Item',
        description: 'New Description'
      };

      const response = await request(app)
        .post('/api/items')
        .send(newItem)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name', 'New Item');
      expect(response.body).toHaveProperty('description', 'New Description');
      expect(response.body).toHaveProperty('createdAt');
    });

    it('should return 400 when name is missing', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({ description: 'No name' })
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Bad Request');
      expect(response.body).toHaveProperty('message', 'Name is required');
    });
  });

  describe('PUT /api/items/:id', () => {
    it('should update an existing item', async () => {
      const updates = {
        name: 'Updated Name',
        description: 'Updated Description'
      };

      const response = await request(app)
        .put('/api/items/test-1')
        .send(updates)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id', 'test-1');
      expect(response.body).toHaveProperty('name', 'Updated Name');
      expect(response.body).toHaveProperty('description', 'Updated Description');
      expect(response.body).toHaveProperty('updatedAt');
    });

    it('should return 404 for non-existent item', async () => {
      const response = await request(app)
        .put('/api/items/non-existent')
        .send({ name: 'Test' })
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Not Found');
    });
  });

  describe('DELETE /api/items/:id', () => {
    it('should delete an existing item', async () => {
      await request(app)
        .delete('/api/items/test-1')
        .expect(204);

      // Verify item is deleted
      await request(app)
        .get('/api/items/test-1')
        .expect(404);
    });

    it('should return 404 for non-existent item', async () => {
      const response = await request(app)
        .delete('/api/items/non-existent')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Not Found');
    });
  });
});

