/**
 * Consumer Contract Tests using Pact
 * GitOps Workshop - PlatformCon 2026
 * 
 * These tests define the contract from the consumer's perspective.
 * They generate a Pact file that is then verified by the provider.
 * 
 * Run in ArgoCD PreSync hooks to ensure API compatibility before deployment.
 */

const { PactV3, MatchersV3 } = require('@pact-foundation/pact');
const path = require('path');

const { like, eachLike, regex } = MatchersV3;

// Create Pact provider
const provider = new PactV3({
  consumer: 'WebApp',
  provider: 'DemoAPI',
  logLevel: 'warn',
  dir: path.resolve(__dirname, 'pacts'),
});

describe('Demo API Contract Tests', () => {
  describe('Health Endpoints', () => {
    it('should return healthy status from /health', async () => {
      // Define the expected interaction
      await provider
        .given('the API is healthy')
        .uponReceiving('a request for health status')
        .withRequest({
          method: 'GET',
          path: '/health',
        })
        .willRespondWith({
          status: 200,
          headers: {
            'Content-Type': regex({
              generate: 'application/json; charset=utf-8',
              matcher: 'application/json.*',
            }),
          },
          body: {
            status: 'healthy',
            timestamp: like('2024-01-01T00:00:00.000Z'),
            uptime: like(123.456),
          },
        });

      // Execute the test
      await provider.executeTest(async (mockServer) => {
        const response = await fetch(`${mockServer.url}/health`);
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body.status).toBe('healthy');
        expect(body).toHaveProperty('timestamp');
        expect(body).toHaveProperty('uptime');
      });
    });

    it('should return ready status from /health/ready', async () => {
      await provider
        .given('the API is ready')
        .uponReceiving('a request for readiness status')
        .withRequest({
          method: 'GET',
          path: '/health/ready',
        })
        .willRespondWith({
          status: 200,
          headers: {
            'Content-Type': regex({
              generate: 'application/json; charset=utf-8',
              matcher: 'application/json.*',
            }),
          },
          body: {
            status: 'ready',
            timestamp: like('2024-01-01T00:00:00.000Z'),
          },
        });

      await provider.executeTest(async (mockServer) => {
        const response = await fetch(`${mockServer.url}/health/ready`);
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body.status).toBe('ready');
      });
    });
  });

  describe('Items API', () => {
    it('should return list of items from GET /api/items', async () => {
      await provider
        .given('items exist')
        .uponReceiving('a request for all items')
        .withRequest({
          method: 'GET',
          path: '/api/items',
        })
        .willRespondWith({
          status: 200,
          headers: {
            'Content-Type': regex({
              generate: 'application/json; charset=utf-8',
              matcher: 'application/json.*',
            }),
          },
          body: {
            count: like(2),
            items: eachLike({
              id: like('item-123'),
              name: like('Sample Item'),
              description: like('A sample item'),
              createdAt: like('2024-01-01T00:00:00.000Z'),
            }),
          },
        });

      await provider.executeTest(async (mockServer) => {
        const response = await fetch(`${mockServer.url}/api/items`);
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body).toHaveProperty('count');
        expect(body).toHaveProperty('items');
        expect(Array.isArray(body.items)).toBe(true);
      });
    });

    it('should create a new item with POST /api/items', async () => {
      await provider
        .given('the API is ready to accept items')
        .uponReceiving('a request to create an item')
        .withRequest({
          method: 'POST',
          path: '/api/items',
          headers: {
            'Content-Type': 'application/json',
          },
          body: {
            name: 'New Item',
            description: 'A new item description',
          },
        })
        .willRespondWith({
          status: 201,
          headers: {
            'Content-Type': regex({
              generate: 'application/json; charset=utf-8',
              matcher: 'application/json.*',
            }),
          },
          body: {
            id: like('item-abc123'),
            name: 'New Item',
            description: 'A new item description',
            createdAt: like('2024-01-01T00:00:00.000Z'),
          },
        });

      await provider.executeTest(async (mockServer) => {
        const response = await fetch(`${mockServer.url}/api/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'New Item',
            description: 'A new item description',
          }),
        });
        const body = await response.json();

        expect(response.status).toBe(201);
        expect(body).toHaveProperty('id');
        expect(body.name).toBe('New Item');
      });
    });

    it('should return 400 when creating item without name', async () => {
      await provider
        .given('the API validates input')
        .uponReceiving('a request to create an item without name')
        .withRequest({
          method: 'POST',
          path: '/api/items',
          headers: {
            'Content-Type': 'application/json',
          },
          body: {
            description: 'No name provided',
          },
        })
        .willRespondWith({
          status: 400,
          headers: {
            'Content-Type': regex({
              generate: 'application/json; charset=utf-8',
              matcher: 'application/json.*',
            }),
          },
          body: {
            error: 'Bad Request',
            message: like('Name is required'),
          },
        });

      await provider.executeTest(async (mockServer) => {
        const response = await fetch(`${mockServer.url}/api/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description: 'No name provided' }),
        });

        expect(response.status).toBe(400);
      });
    });

    it('should return 404 for non-existent item', async () => {
      await provider
        .given('item does not exist')
        .uponReceiving('a request for a non-existent item')
        .withRequest({
          method: 'GET',
          path: '/api/items/non-existent-id',
        })
        .willRespondWith({
          status: 404,
          headers: {
            'Content-Type': regex({
              generate: 'application/json; charset=utf-8',
              matcher: 'application/json.*',
            }),
          },
          body: {
            error: 'Not Found',
            message: like("Item with id 'non-existent-id' not found"),
          },
        });

      await provider.executeTest(async (mockServer) => {
        const response = await fetch(`${mockServer.url}/api/items/non-existent-id`);

        expect(response.status).toBe(404);
      });
    });
  });

  describe('Root Endpoint', () => {
    it('should return API info from GET /', async () => {
      await provider
        .given('the API is running')
        .uponReceiving('a request for API information')
        .withRequest({
          method: 'GET',
          path: '/',
        })
        .willRespondWith({
          status: 200,
          headers: {
            'Content-Type': regex({
              generate: 'application/json; charset=utf-8',
              matcher: 'application/json.*',
            }),
          },
          body: {
            name: 'Demo API',
            version: like('1.0.0'),
            description: like('GitOps Workshop Demo - PlatformCon 2026'),
            endpoints: {
              health: '/health',
              ready: '/ready',
              metrics: '/metrics',
              items: '/api/items',
            },
          },
        });

      await provider.executeTest(async (mockServer) => {
        const response = await fetch(`${mockServer.url}/`);
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body.name).toBe('Demo API');
        expect(body).toHaveProperty('endpoints');
      });
    });
  });
});

