import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Analise, Participacao, ValorDaCota } from './api';
import {
  atalhosDoValorPago,
  depoisDoPagamento,
  detalheDoComprovante,
  editarComprovante,
  enviarComprovante,
  rotulosDaCaixinhaDoAno,
  saldoAntes,
  textosDeEmDia,
} from './participante';

const participanteId = '11111111-1111-4111-8111-111111111111';
const arquivo = new File(['%PDF'], 'pix.pdf');

// Answers each call with the next response, and keeps the calls.
const responde = (...respostas: Response[]) => {
  const fetch = vi.fn(async () => respostas.shift() ?? new Response(null, { status: 500 }));
  vi.stubGlobal('fetch', fetch);
  return () =>
    (fetch.mock.calls as unknown as [string, RequestInit][]).map(([caminho, init]) => ({
      caminho,
      corpo: init.body,
    }));
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('enviarComprovante', () => {
  it('guarda the comprovante for the participante, then sends it with the valor pago', async () => {
    const chamadas = responde(
      Response.json({ id: 'arquivo' }, { status: 201 }),
      Response.json({ id: 'comprovante' }, { status: 201 }),
    );
    expect(
      await enviarComprovante('token', {
        participanteId,
        valorEmCentavos: 3000,
        comprovante: arquivo,
      }),
    ).toEqual({ feito: true, id: 'comprovante' });
    const [guardar, enviar] = chamadas();
    expect(guardar?.caminho).toBe('/api/financeiro/guardar-comprovante');
    const form = guardar?.corpo as FormData;
    expect(form.get('participanteId')).toBe(participanteId);
    expect(enviar?.caminho).toBe('/api/financeiro/enviar-comprovante');
    expect(JSON.parse(enviar?.corpo as string)).toEqual({
      valorEmCentavos: 3000,
      comprovanteId: 'arquivo',
    });
  });

  it('does not send the comprovante when the arquivo is refused', async () => {
    const chamadas = responde(Response.json({ error: 'tipo-nao-aceito' }, { status: 400 }));
    expect(
      await enviarComprovante('token', {
        participanteId,
        valorEmCentavos: 3000,
        comprovante: arquivo,
      }),
    ).toEqual({ feito: false, erro: 'tipo-nao-aceito' });
    expect(chamadas()).toHaveLength(1);
  });
});

describe('editarComprovante', () => {
  const atual = {
    id: 'comprovante',
    participanteId,
    comprovanteId: 'arquivo',
    valorEmCentavos: 3000,
  };

  it('keeps the arquivo when no other is picked', async () => {
    for (const comprovante of [null, new File([], '')]) {
      const chamadas = responde(new Response(null, { status: 204 }));
      expect(
        await editarComprovante('token', { ...atual, valorEmCentavos: 2500, comprovante }),
      ).toEqual({ feito: true });
      const [editar, ...outras] = chamadas();
      expect(outras).toEqual([]);
      expect(editar?.caminho).toBe('/api/financeiro/comprovante-enviado/comprovante/editar');
      expect(JSON.parse(editar?.corpo as string)).toEqual({
        valorEmCentavos: 2500,
        comprovanteId: 'arquivo',
      });
    }
  });

  it('guarda the other arquivo first, then edits with it', async () => {
    const chamadas = responde(
      Response.json({ id: 'outro-arquivo' }, { status: 201 }),
      new Response(null, { status: 204 }),
    );
    expect(await editarComprovante('token', { ...atual, comprovante: arquivo })).toEqual({
      feito: true,
    });
    const [guardar, editar] = chamadas();
    expect(guardar?.caminho).toBe('/api/financeiro/guardar-comprovante');
    expect(JSON.parse(editar?.corpo as string)).toEqual({
      valorEmCentavos: 3000,
      comprovanteId: 'outro-arquivo',
    });
  });
});

describe('detalheDoComprovante', () => {
  const comprovante = { id: 'c', participanteId, comprovanteId: 'a', valorEmCentavos: 3000 };

  it('RN-FIN-10: tells a confirmar, the valor confirmado or the motivo da recusa', () => {
    const com = (analise: Analise) =>
      detalheDoComprovante({ ...comprovante, enviadoEm: '', ...analise });
    expect(com({ situacao: 'a-confirmar' })).toBe('Vale como pagamento quando o gestor confirmar.');
    expect(com({ situacao: 'confirmado', valorConfirmadoEmCentavos: 2000 })).toBe(
      'Valor confirmado: R$\u00a020,00',
    );
    expect(com({ situacao: 'recusado', motivo: 'Ilegível' })).toBe('Motivo: Ilegível');
  });
});

describe('atalhosDoValorPago', () => {
  it('RN-FIN-34: one month, until December and a semester of cota, from the current month', () => {
    expect(atalhosDoValorPago(3000, '2026-10')).toEqual([
      { rotulo: '1 mês', valorEmCentavos: 3000 },
      { rotulo: 'Até dezembro', valorEmCentavos: 9000 },
      { rotulo: 'Semestre', valorEmCentavos: 18000 },
    ]);
  });

  it('RN-FIN-34: a shortcut of the same valor as another is not repeated', () => {
    expect(atalhosDoValorPago(2500, '2026-12').map(({ rotulo }) => rotulo)).toEqual([
      '1 mês',
      'Semestre',
    ]);
    expect(atalhosDoValorPago(2500, '2026-07').map(({ rotulo }) => rotulo)).toEqual([
      '1 mês',
      'Até dezembro',
    ]);
  });
});

describe('saldoAntes', () => {
  it('RN-FIN-35: tells the crédito, the pendência, or that the participante is em dia', () => {
    expect(saldoAntes({ creditoEmCentavos: 500, pendenciaEmCentavos: 0 })).toEqual({
      rotulo: 'Seu crédito',
      valor: 'R$\u00a05,00',
    });
    expect(saldoAntes({ creditoEmCentavos: 0, pendenciaEmCentavos: 3000 })).toEqual({
      rotulo: 'Você deve',
      valor: 'R$\u00a030,00',
    });
    expect(saldoAntes({ creditoEmCentavos: 0, pendenciaEmCentavos: 0 })).toEqual({
      rotulo: 'Situação',
      valor: 'Em dia',
    });
  });
});

describe('depoisDoPagamento', () => {
  const pendente = { creditoEmCentavos: 0, pendenciaEmCentavos: 3000 };

  it('RN-FIN-35: tells how the situação stands after paying', () => {
    expect(depoisDoPagamento('Bia', pendente, 3000)).toEqual({
      situacao: 'em-dia',
      texto: 'Bia fica em dia, sem crédito.',
    });
    expect(depoisDoPagamento('Ana', pendente, 9000)).toEqual({
      situacao: 'credito',
      texto: 'Ana fica com R$\u00a060,00 de crédito.',
    });
    expect(depoisDoPagamento('Você', pendente, 1000)).toEqual({
      situacao: 'pendente',
      texto: 'Você continua pendente em R$\u00a020,00.',
    });
  });

  it('RN-FIN-35: a crédito adds to what is paid', () => {
    expect(
      depoisDoPagamento('Ana', { creditoEmCentavos: 500, pendenciaEmCentavos: 0 }, 1000),
    ).toEqual({ situacao: 'credito', texto: 'Ana fica com R$\u00a015,00 de crédito.' });
  });
});

describe('textosDeEmDia', () => {
  const participacao: Participacao = { tipoDeCota: 'completa', participando: true, troca: null };
  const valores: readonly ValorDaCota[] = [
    { tipoDeCota: 'so-cafe', ano: 2026, valorEmCentavos: 2000 },
    { tipoDeCota: 'completa', ano: 2026, valorEmCentavos: 3000 },
  ];
  const cotaDe = (mes: string) => [{ mes, tipoDeCota: 'completa', valorEmCentavos: 3000 }] as const;
  const semProxima = { destaque: 'Tudo certo', apoio: 'Nenhum crédito nem pendência.' };

  it('RN-PAR-09: tells until when it is em dia, and the next cota, devida on the day 1', () => {
    expect(textosDeEmDia('2026-10', cotaDe('2026-10'), participacao, valores)).toEqual({
      destaque: 'Tudo certo até outubro',
      apoio: 'A próxima cota, de R$\u00a030,00, fica devida em 1º de novembro.',
    });
  });

  it('RN-PAR-05: with a troca waiting, the next cota is of the new tipo', () => {
    const troca = { tipoDeCota: 'so-cafe', aPartirDe: '2026-11' } as const;
    expect(
      textosDeEmDia('2026-10', cotaDe('2026-10'), { ...participacao, troca }, valores).apoio,
    ).toBe('A próxima cota, de R$\u00a020,00, fica devida em 1º de novembro.');
  });

  it('RN-PAR-11: the valor is the one of the year of the next cota, left out while not defined', () => {
    expect(textosDeEmDia('2026-10', cotaDe('2026-10'), participacao, []).apoio).toBe(
      'A próxima cota fica devida em 1º de novembro.',
    );
    expect(textosDeEmDia('2026-12', cotaDe('2026-12'), participacao, valores)).toEqual({
      destaque: 'Tudo certo até dezembro',
      apoio: 'A próxima cota fica devida em 1º de janeiro.',
    });
  });

  it('RN-PAR-09: whoever does not participate has no next cota', () => {
    const saiu = { ...participacao, participando: false };
    expect(textosDeEmDia('2026-10', cotaDe('2026-10'), saiu, valores)).toEqual(semProxima);
  });

  it('RN-PAR-10: whoever just entered still owes the cota of this month, not only the next', () => {
    expect(textosDeEmDia('2026-10', [], participacao, valores)).toEqual(semProxima);
  });
});

describe('rotulosDaCaixinhaDoAno', () => {
  it('names the saldo of the current year as the one now, with the gastos up to this month', () => {
    expect(rotulosDaCaixinhaDoAno(2026, '2026-10')).toEqual({
      saldo: 'Saldo agora',
      periodo: 'De janeiro a outubro, por tipo de gasto',
    });
    expect(rotulosDaCaixinhaDoAno(2026, '2026-01').periodo).toBe('Em janeiro, por tipo de gasto');
  });

  it('names the saldo of a past year as the one at its end', () => {
    expect(rotulosDaCaixinhaDoAno(2025, '2026-10')).toEqual({
      saldo: 'Saldo em 31/12/2025',
      periodo: 'Por tipo de gasto',
    });
  });
});
