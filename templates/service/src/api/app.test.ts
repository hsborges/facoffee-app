import { describe, expect, it } from 'vitest';
import type { Example } from '../domain/example.js';
import { fail, ok } from '../domain/result.js';
import { createLogger } from '../infra/logger.js';
import { type ApiDependencies, createApp } from './app.js';

const example: Example = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Coffee',
  registeredAt: new Date('2026-11-01T03:00:00Z'),
  confirmedAt: null,
};

const app = (deps: Partial<ApiDependencies> = {}) =>
  createApp({
    register: async ({ name }) => (name ? ok(example) : fail('nome-vazio')),
    find: async (id) => (id === example.id ? example : undefined),
    health: async () => ({ database: true, rabbitmq: true }),
    logger: createLogger('test', () => {}),
    ...deps,
  });

const loggedIn = { 'x-user-id': '7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d' };

const post = (body: string, headers: Record<string, string> = loggedIn) =>
  app().request('/registrar-exemplo', {
    method: 'POST',
    body,
    headers: { 'content-type': 'application/json', ...headers },
  });

const get = (id: string, headers: Record<string, string> = loggedIn) =>
  app().request(`/exemplo/${id}`, { headers });

describe('GET /health', () => {
  it('200 when every dependency is healthy', async () => {
    const response = await app().request('/health');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      status: 'ok',
      dependencies: { database: true, rabbitmq: true },
    });
  });

  it('503 when a dependency fails', async () => {
    const response = await app({
      health: async () => ({ database: true, rabbitmq: false }),
    }).request('/health');
    expect(response.status).toBe(503);
  });
});

describe('POST /registrar-exemplo', () => {
  it('201 with the id of the registered example', async () => {
    const response = await post('{"name":"Coffee"}');
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ id: example.id });
  });

  it('400 for a malformed body and for a name the domain rejects', async () => {
    const malformed = await post('{');
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({ error: 'pedido-invalido' });
    const empty = await post('{"name":""}');
    expect(empty.status).toBe(400);
    expect(await empty.json()).toEqual({ error: 'nome-vazio' });
  });

  it('401 without the gateway identity', async () => {
    const response = await post('{"name":"Coffee"}', {});
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: 'nao-autenticado' });
  });
});

describe('GET /exemplo/:id', () => {
  it('200 with the example', async () => {
    const response = await get(example.id);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ id: example.id, name: 'Coffee' });
  });

  it('404 for an unknown or invalid id', async () => {
    for (const id of ['22222222-2222-4222-8222-222222222222', 'abc']) {
      const response = await get(id);
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: 'exemplo-nao-encontrado' });
    }
  });

  it('401 without the gateway identity', async () => {
    const response = await get(example.id, {});
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: 'nao-autenticado' });
  });

  it('500 when a dependency throws', async () => {
    const response = await app({ find: () => Promise.reject(new Error('down')) }).request(
      `/exemplo/${example.id}`,
      { headers: loggedIn },
    );
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: 'erro-interno' });
  });
});
