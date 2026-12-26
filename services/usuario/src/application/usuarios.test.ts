import { describe, expect, it } from 'vitest';
import type { Event } from '../domain/event.js';
import type { Perfil, UsuarioRegistrado } from '../domain/usuario.js';
import {
  desativarAcesso,
  listarUsuarios,
  type Repository,
  reativarAcesso,
  registrarAcesso,
} from './usuarios.js';

const now = new Date('2026-11-01T03:00:00Z');
const gestor = { id: 'gestor-1', perfis: ['gestor'] as const };
const participante = { id: 'user-2', perfis: [] as const };

// `conhecidos`: usuários already registered by a previous access.
const inMemory = (conhecidos: readonly string[] = []) => {
  const usuarios = new Map<string, Omit<UsuarioRegistrado, 'desativado'>>(
    conhecidos.map((id) => [id, { id, nome: '', email: '' }]),
  );
  const perfis = new Map<string, readonly Perfil[]>();
  const desativados = new Map<string, Date>();
  const events: Event[] = [];
  const repository: Repository = {
    estaDesativado: async (id) => desativados.has(id),
    salvar: async (desativacao, newEvents) => {
      desativados.set(desativacao.id, desativacao.desativadoEm);
      events.push(...newEvents);
    },
    registrar: async ({ perfis: doUsuario, ...usuario }) => {
      usuarios.set(usuario.id, usuario);
      perfis.set(usuario.id, doUsuario);
    },
    listar: async () =>
      [...usuarios.values()].map((u) => ({ ...u, desativado: desativados.has(u.id) })),
    buscar: async (id) => usuarios.get(id),
    gestores: async () => [],
    reativar: async (id) => {
      desativados.delete(id);
    },
  };
  let n = 0;
  const clock = { now: () => now, newId: () => `id-${++n}` };
  return {
    desativados,
    events,
    perfis,
    desativar: desativarAcesso(repository, clock),
    registrar: registrarAcesso(repository),
    listar: listarUsuarios(repository),
    reativar: reativarAcesso(repository),
  };
};

describe('desativarAcesso', () => {
  it('saves the desativação together with Usuário desativado', async () => {
    const { desativados, events, desativar } = inMemory(['user-1']);

    expect(await desativar(gestor, 'user-1')).toEqual({ ok: true, value: undefined });
    expect(desativados.get('user-1')).toEqual(now);
    expect(events).toMatchObject([
      { type: 'user.user-deactivated', payload: { userId: 'user-1' } },
    ]);
  });

  it('RN-USU-03: does not publish again for an usuário already desativado', async () => {
    const { events, desativar } = inMemory(['user-1']);

    await desativar(gestor, 'user-1');
    expect(await desativar(gestor, 'user-1')).toEqual({ ok: true, value: undefined });
    expect(events).toHaveLength(1);
  });

  it('saves nothing when the domain rejects the command', async () => {
    const { desativados, desativar } = inMemory(['user-1']);

    expect(await desativar(participante, 'user-1')).toEqual({
      ok: false,
      error: 'sem-permissao',
    });
    expect(desativados.size).toBe(0);
  });

  it('refuses an usuário never registered, saving and publishing nothing', async () => {
    const { desativados, events, desativar } = inMemory();

    expect(await desativar(gestor, 'user-9')).toEqual({
      ok: false,
      error: 'usuario-nao-encontrado',
    });
    expect(desativados.size).toBe(0);
    expect(events).toHaveLength(0);
  });
});

describe('registrarAcesso and listarUsuarios', () => {
  const joao = { id: 'user-1', nome: 'João', email: 'joao@facoffee.local' };
  const comPerfis = { ...joao, perfis: [] as const };

  it('RN-USU-05: registers the usuário on the first access and lists them to the gestor', async () => {
    const { registrar, listar } = inMemory();

    expect(await registrar(comPerfis)).toBe('ativo');
    expect(await listar(gestor)).toEqual({ ok: true, value: [{ ...joao, desativado: false }] });
  });

  it('RN-USU-05: updates nome and email on the next access', async () => {
    const { registrar, listar } = inMemory();

    await registrar(comPerfis);
    await registrar({ ...comPerfis, nome: 'João Café', email: 'joao.cafe@facoffee.local' });
    expect(await listar(gestor)).toEqual({
      ok: true,
      value: [
        { id: 'user-1', nome: 'João Café', email: 'joao.cafe@facoffee.local', desativado: false },
      ],
    });
  });

  it('RN-USU-05: keeps the perfis of the latest access', async () => {
    const { registrar, perfis } = inMemory();

    await registrar(comPerfis);
    await registrar({ ...comPerfis, perfis: ['gestor'] });
    expect(perfis.get(joao.id)).toEqual(['gestor']);
  });

  it('tells a desativado access apart and shows it in the listing', async () => {
    const { registrar, listar, desativar } = inMemory();

    await registrar(comPerfis);
    await desativar(gestor, joao.id);
    expect(await registrar(comPerfis)).toBe('desativado');
    expect(await listar(gestor)).toEqual({ ok: true, value: [{ ...joao, desativado: true }] });
  });

  it('RN-USU-06: only the gestor lists the usuários', async () => {
    expect(await inMemory().listar(participante)).toEqual({ ok: false, error: 'sem-permissao' });
  });
});

describe('reativarAcesso', () => {
  it('RN-USU-04: the gestor reactivates a desativado access', async () => {
    const { desativados, desativar, reativar } = inMemory(['user-1', 'user-2']);

    await desativar(gestor, 'user-1');
    expect(await reativar(gestor, 'user-1')).toEqual({ ok: true, value: undefined });
    expect(desativados.size).toBe(0);
  });

  it('RN-USU-04: only the gestor reactivates, even their own access', async () => {
    const { desativados, desativar, reativar } = inMemory(['user-1', 'user-2']);

    await desativar(participante, participante.id);
    expect(await reativar(participante, participante.id)).toEqual({
      ok: false,
      error: 'sem-permissao',
    });
    expect(desativados.size).toBe(1);
  });

  it('refuses an usuário never registered', async () => {
    expect(await inMemory().reativar(gestor, 'user-9')).toEqual({
      ok: false,
      error: 'usuario-nao-encontrado',
    });
  });
});
