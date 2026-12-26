// Needs the local compose: cd infra && docker compose -f docker-compose.dev.yml up -d --wait postgres rabbitmq
import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import amqplib from 'amqplib';
import { afterAll, expect, it, vi } from 'vitest';
import { createLogger } from './infra/logger.js';
import { EXCHANGE } from './infra/rabbitmq.js';
import { startService } from './service.js';

const config = {
  service: 'user',
  port: 0,
  databaseUrl: process.env.DATABASE_URL ?? 'postgres://usuario@localhost:5432/usuario',
  rabbitmqUrl: process.env.RABBITMQ_URL ?? 'amqp://facoffee:facoffee@localhost:5672',
};
vi.setConfig({ testTimeout: 20_000, hookTimeout: 20_000 });

const amqp = await amqplib.connect(config.rabbitmqUrl);
const channel = await amqp.createChannel();
await channel.assertExchange(EXCHANGE, 'topic', { durable: true });
const { queue } = await channel.assertQueue('', { exclusive: true });
await channel.bindQueue(queue, EXCHANGE, 'user.user-deactivated.v1');
const received: unknown[] = [];
await channel.consume(queue, (msg) => msg && received.push(JSON.parse(msg.content.toString())), {
  noAck: true,
});

const running = await startService(
  config,
  createLogger('test', () => {}),
);
const url = `http://127.0.0.1:${running.port}`;

afterAll(async () => {
  await running.stop();
  await amqp.close();
});

const eventually = async (check: () => boolean, timeoutMs = 10_000) => {
  const deadline = Date.now() + timeoutMs;
  while (!check() && Date.now() < deadline) await sleep(100);
  return check();
};

it('RN-USU-01, RN-USU-02, RN-USU-03: publishes Usuário desativado once and blocks the access', async () => {
  const id = randomUUID();
  const desativar = () =>
    fetch(`${url}/${id}/desativar`, {
      method: 'POST',
      headers: { 'x-user-id': id, 'x-user-roles': 'default-roles-facoffee' },
    });
  const acesso = () => fetch(`${url}/acesso`, { headers: { 'x-user-id': id } });

  expect((await acesso()).status).toBe(204);
  expect((await desativar()).status).toBe(204);
  expect((await desativar()).status).toBe(204);
  expect((await acesso()).status).toBe(403);

  const mine = () =>
    received.filter((e) => (e as { payload: { userId: string } }).payload.userId === id);
  expect(await eventually(() => mine().length > 0)).toBe(true);
  await sleep(1000);
  expect(mine()).toMatchObject([{ type: 'user.user-deactivated', version: 1 }]);
});

it('RN-USU-01, RN-USU-04, RN-USU-05: registers the usuário on the first access and the gestor reactivates them', async () => {
  const id = randomUUID();
  const gestor = { 'x-user-id': randomUUID(), 'x-user-roles': 'gestor' };
  const acesso = (nome: string) =>
    fetch(`${url}/acesso`, {
      headers: { 'x-user-id': id, 'x-user-name': encodeURIComponent(nome), 'x-user-email': '' },
    });
  const listar = async () =>
    ((await (await fetch(`${url}/`, { headers: gestor })).json()) as { id: string }[]).find(
      (u) => u.id === id,
    );
  const post = (acao: string, headers: Record<string, string>) =>
    fetch(`${url}/${id}/${acao}`, { method: 'POST', headers });

  expect(await listar()).toBeUndefined();
  expect((await post('desativar', gestor)).status).toBe(404);
  expect((await acesso('João')).status).toBe(204);
  expect((await acesso('João Café')).status).toBe(204);
  expect(await listar()).toEqual({ id, nome: 'João Café', email: '', desativado: false });
  expect(await (await fetch(`${url}/contato/${id}`)).json()).toEqual({
    id,
    nome: 'João Café',
    email: '',
  });

  expect((await post('desativar', gestor)).status).toBe(204);
  expect((await acesso('João Café')).status).toBe(403);
  expect(await listar()).toMatchObject({ desativado: true });

  expect(
    (await post('reativar', { 'x-user-id': id, 'x-user-roles': 'default-roles-facoffee' })).status,
  ).toBe(403);
  expect((await post('reativar', gestor)).status).toBe(204);
  expect((await acesso('João Café')).status).toBe(204);
  expect(await listar()).toMatchObject({ desativado: false });
});

it('RN-USU-05: answers the contatos of the gestores ativos, with the perfis of their latest access', async () => {
  const acesso = (id: string, roles: string) =>
    fetch(`${url}/acesso`, {
      headers: {
        'x-user-id': id,
        'x-user-name': 'Gestora',
        'x-user-email': 'gestora%40facoffee.local',
        'x-user-roles': roles,
      },
    });
  const gestora = randomUUID();
  const deixouDeSer = randomUUID();
  const desativada = randomUUID();
  await acesso(gestora, 'default-roles-facoffee,gestor');
  await acesso(deixouDeSer, 'gestor');
  await acesso(deixouDeSer, 'default-roles-facoffee');
  await acesso(desativada, 'gestor');
  const desativou = await fetch(`${url}/${desativada}/desativar`, {
    method: 'POST',
    headers: { 'x-user-id': desativada, 'x-user-roles': 'gestor' },
  });
  expect(desativou.status).toBe(204);

  const gestores = (await (await fetch(`${url}/contato/gestor`)).json()) as { id: string }[];
  expect(gestores).toContainEqual({
    id: gestora,
    nome: 'Gestora',
    email: 'gestora@facoffee.local',
  });
  expect(gestores.map((g) => g.id)).not.toContain(deixouDeSer);
  expect(gestores.map((g) => g.id)).not.toContain(desativada);
});
