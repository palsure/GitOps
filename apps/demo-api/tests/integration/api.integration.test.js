const request = require('supertest');
const app = require('../../src/app');
const itemsRouter = require('../../src/routes/items');

/**
 * Integration tests for the Demo API
 * These tests verify the complete request/response cycle
 */
describe('API Integration Tests', () => {
  beforeAll(() => {
    // Start with a clean state
    itemsRouter.clearItems();
  });

  afterAll(() => {
    itemsRouter.clearItems();
  });

  describe('Complete Item Lifecycle', () => {
    let createdItemId;

    it('should start with empty items list', async () => {
      const response = await request(app)
        .get('/api/items')
        .expect(200);

      expect(response.body.count).toBe(0);
      expect(response.body.items).toHaveLength(0);
    });

    it('should create a new item', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({
          name: 'Integration Test Item',
          description: 'Created during integration testing'
        })
        .expect(201);

      createdItemId = response.body.id;
      expect(createdItemId).toBeDefined();
      expect(response.body.name).toBe('Integration Test Item');
    });

    it('should retrieve the created item', async () => {
      const response = await request(app)
        .get(`/api/items/${createdItemId}`)
        .expect(200);

      expect(response.body.id).toBe(createdItemId);
      expect(response.body.name).toBe('Integration Test Item');
    });

    it('should update the item', async () => {
      const response = await request(app)
        .put(`/api/items/${createdItemId}`)
        .send({
          name: 'Updated Integration Test Item',
          description: 'Updated during integration testing'
        })
        .expect(200);

      expect(response.body.name).toBe('Updated Integration Test Item');
      expect(response.body.updatedAt).toBeDefined();
    });

    it('should list items including the updated item', async () => {
      const response = await request(app)
        .get('/api/items')
        .expect(200);

      expect(response.body.count).toBe(1);
      expect(response.body.items[0].name).toBe('Updated Integration Test Item');
    });

    it('should delete the item', async () => {
      await request(app)
        .delete(`/api/items/${createdItemId}`)
        .expect(204);
    });

    it('should confirm item is deleted', async () => {
      await request(app)
        .get(`/api/items/${createdItemId}`)
        .expect(404);
    });
  });

  describe('Health Check Integration', () => {
    it('should pass all health checks when healthy', async () => {
      // Check liveness
      const livenessResponse = await request(app)
        .get('/health')
        .expect(200);
      expect(livenessResponse.body.status).toBe('healthy');

      // Check readiness
      const readinessResponse = await request(app)
        .get('/health/ready')
        .expect(200);
      expect(readinessResponse.body.status).toBe('ready');

      // Check detailed health
      const detailedResponse = await request(app)
        .get('/health/detailed')
        .expect(200);
      expect(detailedResponse.body.status).toBe('healthy');
      expect(detailedResponse.body.checks.memory.status).toBe('pass');
    });
  });

  describe('Metrics Integration', () => {
    it('should increment request counters', async () => {
      // Make a few requests
      await request(app).get('/health');
      await request(app).get('/api/items');
      await request(app).get('/api/items');

      // Check metrics
      const metricsResponse = await request(app)
        .get('/metrics')
        .expect(200);

      expect(metricsResponse.text).toContain('http_requests_total');
      expect(metricsResponse.text).toContain('http_request_duration_seconds');
    });
  });

  describe('Error Handling', () => {
    it('should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/api/items')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      // Express handles malformed JSON with a 400
    });

    it('should handle missing required fields', async () => {
      const response = await request(app)
        .post('/api/items')
        .send({})
        .expect(400);

      expect(response.body.error).toBe('Bad Request');
    });
  });
});

