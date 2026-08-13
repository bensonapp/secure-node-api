const request = require('supertest');
const { describe, it, expect } = require('vitest');
const app = require('../server.js');

describe('Health Endpoint', () => {
    it('should return 200 UP status', async () => {
        const response = await request(app).get('/health');
        expect(response.status).toBe(200);
        expect(response.body).toEqual({ status: 'UP' });
    });
});
