import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../src/app.js';
import env from '../src/config/env.js';
import { analyzeResumeText } from '../src/services/geminiService.js';

let server;
let baseUrl;

before(
  () =>
    new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    })
);

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

describe('ApplyTrack API smoke & security checks', () => {
  it('GET /api/health returns 200 OK', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'applytrack-backend');
  });

  it('rejects unauthenticated access to protected routes with 401', async () => {
    for (const path of ['/api/applications', '/api/reminders', '/api/resumes', '/api/auth/me']) {
      const res = await fetch(`${baseUrl}${path}`);
      assert.equal(res.status, 401, `${path} should require authentication`);
    }
  });

  it('rejects invalid JWT tokens with 401', async () => {
    const fakeToken = jwt.sign({ id: '000000000000000000000000' }, 'wrong_secret');
    const res = await fetch(`${baseUrl}/api/applications`, {
      headers: { Authorization: `Bearer ${fakeToken}` },
    });
    assert.equal(res.status, 401);
  });

  it('validates registration input before hitting database', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Alex', email: 'alex@example.com', password: 'short' }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.equal(body.success, false);
  });

  it('throws 503 ApiError when GEMINI_API_KEY is not configured', async () => {
    const originalKey = env.geminiApiKey;
    env.geminiApiKey = '';
    try {
      await assert.rejects(
        () => analyzeResumeText('Sample resume text with JavaScript and React'),
        (err) => err.statusCode === 503
      );
    } finally {
      env.geminiApiKey = originalKey;
    }
  });
});
