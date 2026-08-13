const request = require('supertest');
const { test, describe } = require('node:test');
const assert = require('node:assert');
const app = require('../server.js');

describe('Health Endpoint', () => {
    test('should return 200 UP status', async () => {
        const response = await request(app).get('/health');
        assert.strictEqual(response.status, 200);
        assert.deepStrictEqual(response.body, { status: 'UP' });
    });
});
