const request = require('supertest');
const app = require('../../src/app');

describe('Health Routes', () => {
  describe('GET /health', () => {
    it('should return healthy status', async () => {
      const response = await request(app)
        .get('/health')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
    });
  });

  describe('GET /health/ready', () => {
    it('should return ready status by default', async () => {
      const response = await request(app)
        .get('/health/ready')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ready');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('GET /health/detailed', () => {
    it('should return detailed health information', async () => {
      const response = await request(app)
        .get('/health/detailed')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('memory');
      expect(response.body).toHaveProperty('checks');
      expect(response.body.checks).toHaveProperty('memory');
    });
  });

  describe('POST /health/ready/toggle', () => {
    it('should toggle readiness status', async () => {
      // First toggle - should become not ready
      const response1 = await request(app)
        .post('/health/ready/toggle')
        .expect(200);

      expect(response1.body).toHaveProperty('status', 'not ready');

      // Check that ready endpoint returns 503
      await request(app)
        .get('/health/ready')
        .expect(503);

      // Toggle back to ready
      const response2 = await request(app)
        .post('/health/ready/toggle')
        .expect(200);

      expect(response2.body).toHaveProperty('status', 'ready');

      // Verify it's back to ready
      await request(app)
        .get('/health/ready')
        .expect(200);
    });
  });
});

