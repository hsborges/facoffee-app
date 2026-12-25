import { describe, expect, it } from 'vitest';
import { avisosDoEvento, type Contato, enderecar, proximaTentativa } from './aviso.js';
import type { Event } from './event.js';
import { ok } from './result.js';

const ana: Contato = {
  id: '7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d',
  nome: 'Ana',
  email: 'ana@facoffee.local',
};
const bia: Contato = {
  id: '2b3c4d5e-6f70-4a81-9b2c-3d4e5f6a7b8c',
  nome: 'Bia',
  email: 'bia@facoffee.local',
};
const contatos = [ana, bia];
const gestor: Contato = {
  id: '9e8d7c6b-5a49-4382-a716-151413121110',
  nome: 'Gestor',
  email: 'gestor@facoffee.local',
};

const evento = (type: string, payload: unknown): Event => ({
  id: '0b6f2f0e-6a1c-4c55-9a43-6f1f1b0c9e14',
  type,
  version: 1,
  occurredAt: '2026-11-01T03:00:00Z',
  payload,
});

const avisos = (event: Event, lista: readonly Contato[], gestores = [gestor]) => {
  const result = avisosDoEvento(event);
  return result.ok ? ok(enderecar(result.value, lista, gestores)) : result;
};

// Intl puts a non-breaking space after R$.
const reais = (texto: string) => texto.replaceAll('\u00a0', ' ');

describe('avisos', () => {
  it('Valor da cota definido ainda não avisa ninguém', () => {
    const event = evento('participation.contribution-amount-set', {
      contributionType: 'coffee-only',
      year: 2027,
      amountInCents: 2500,
    });
    expect(avisos(event, contatos)).toEqual({
      ok: true,
      value: { emails: [], semContato: [], semGestor: false },
    });
  });

  it('cumprimenta o participante pelo nome', () => {
    const result = avisos(
      evento('finance.payment-received', {
        participantId: ana.id,
        amountInCents: 1,
        method: 'pix',
      }),
      contatos,
    );
    expect(result.ok && result.value.emails[0]?.texto).toMatch(/^Olá, Ana\./);
  });

  it('RN-NOT-02: Pagamento recebido avisa o participante, com a forma do pagamento', () => {
    const payload = { paymentId: bia.id, participantId: ana.id, amountInCents: 18000 };
    const pix = avisos(evento('finance.payment-received', { ...payload, method: 'pix' }), contatos);
    const cash = avisos(
      evento('finance.payment-received', { ...payload, method: 'cash' }),
      contatos,
    );
    expect(pix.ok && pix.value.emails).toEqual([
      expect.objectContaining({ para: 'ana@facoffee.local', assunto: 'Pagamento recebido' }),
    ]);
    expect(reais(pix.ok ? (pix.value.emails[0]?.texto ?? '') : '')).toContain(
      'O gestor recebeu um pagamento de R$ 180,00 por PIX em seu nome.',
    );
    expect(reais(cash.ok ? (cash.value.emails[0]?.texto ?? '') : '')).toContain(
      'O gestor recebeu um pagamento de R$ 180,00 em dinheiro em seu nome.',
    );
  });

  it('RN-NOT-03: Complemento solicitado avisa cada participante da sua parte', () => {
    const result = avisos(
      evento('finance.top-up-requested', {
        topUpId: ana.id,
        totalAmountInCents: 1001,
        shares: [
          { participantId: ana.id, amountInCents: 501 },
          { participantId: bia.id, amountInCents: 500 },
        ],
      }),
      contatos,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.emails.map((e) => [e.para, e.assunto])).toEqual([
      ['ana@facoffee.local', 'Complemento solicitado'],
      ['bia@facoffee.local', 'Complemento solicitado'],
    ]);
    expect(reais(result.value.emails[1]?.texto ?? '')).toContain(
      'o gestor solicitou um complemento de R$ 10,01, dividido entre os participantes ativos. A sua parte é de R$ 5,00.',
    );
  });

  it('RN-NOT-04: Reembolso feito avisa quem pagou o gasto do próprio bolso', () => {
    const result = avisos(
      evento('finance.reimbursement-made', {
        reimbursementId: ana.id,
        expenseId: bia.id,
        participantId: bia.id,
        amountInCents: 4590,
      }),
      contatos,
    );
    expect(result.ok && result.value.emails).toEqual([
      expect.objectContaining({ para: 'bia@facoffee.local', assunto: 'Reembolso feito' }),
    ]);
    expect(reais(result.ok ? (result.value.emails[0]?.texto ?? '') : '')).toContain(
      'O gestor fez o reembolso de R$ 45,90 do gasto que você pagou do próprio bolso.',
    );
  });

  it('RN-NOT-05: Comprovante enviado avisa cada gestor, com o nome de quem enviou e o valor', () => {
    const outro = { ...bia, id: gestor.id.replace('9e', '8e'), email: 'outro@facoffee.local' };
    const enviado = evento('finance.receipt-sent', {
      receiptId: bia.id,
      participantId: ana.id,
      amountInCents: 3000,
    });
    const result = avisos(enviado, contatos, [gestor, outro]);
    expect(result.ok && result.value.emails.map((e) => [e.para, e.assunto])).toEqual([
      ['gestor@facoffee.local', 'Comprovante enviado'],
      ['outro@facoffee.local', 'Comprovante enviado'],
    ]);
    expect(reais(result.ok ? (result.value.emails[0]?.texto ?? '') : '')).toBe(
      'Olá, Gestor.\n\nAna enviou um comprovante de R$ 30,00 para você confirmar ou recusar no FACOFFEE.\n\nFACOFFEE\n',
    );
    const semNome = avisos(enviado, []);
    expect(semNome.ok && semNome.value.emails[0]?.texto).toContain('Um participante enviou');
  });

  it('RN-NOT-05: Comprovante enviado sem gestor conhecido não envia e-mail e avisa a falta', () => {
    const enviado = evento('finance.receipt-sent', {
      receiptId: bia.id,
      participantId: ana.id,
      amountInCents: 3000,
    });
    expect(avisos(enviado, contatos, [])).toEqual({
      ok: true,
      value: { emails: [], semContato: [], semGestor: true },
    });
  });

  it('RN-NOT-06: Comprovante recusado avisa o participante do valor e do motivo', () => {
    const result = avisos(
      evento('finance.receipt-rejected', {
        receiptId: bia.id,
        participantId: ana.id,
        amountInCents: 3000,
        reason: 'Não achei o PIX.',
      }),
      contatos,
    );
    expect(result.ok && result.value.emails).toEqual([
      expect.objectContaining({ para: 'ana@facoffee.local', assunto: 'Comprovante recusado' }),
    ]);
    expect(reais(result.ok ? (result.value.emails[0]?.texto ?? '') : '')).toContain(
      'O gestor recusou o comprovante de R$ 30,00 que você enviou, e ele não conta como pagamento.\n\nMotivo: Não achei o PIX.',
    );
  });

  it('separa quem não tem contato, sem e-mail', () => {
    const semCadastro = '4d5e6f70-8192-4a3b-9d4e-5f6a7b8c9d0e';
    const result = avisos(
      evento('finance.reimbursement-made', {
        reimbursementId: ana.id,
        expenseId: bia.id,
        participantId: semCadastro,
        amountInCents: 4590,
      }),
      contatos,
    );
    expect(result).toEqual({
      ok: true,
      value: { emails: [], semContato: [semCadastro], semGestor: false },
    });
  });

  it('cumprimenta sem nome quando o contato não tem nome', () => {
    const result = avisos(
      evento('finance.payment-received', {
        paymentId: ana.id,
        participantId: ana.id,
        amountInCents: 100,
        method: 'pix',
      }),
      [{ ...ana, nome: '' }],
    );
    expect(result.ok && result.value.emails[0]?.texto).toMatch(/^Olá\./);
  });

  it.each([
    [
      'valor zero',
      'finance.payment-received',
      { participantId: ana.id, amountInCents: 0, method: 'pix' },
    ],
    [
      'forma desconhecida',
      'finance.payment-received',
      { participantId: ana.id, amountInCents: 1, method: 'boleto' },
    ],
    [
      'participante sem uuid',
      'finance.reimbursement-made',
      { participantId: '1', amountInCents: 1 },
    ],
    ['complemento sem partes', 'finance.top-up-requested', { totalAmountInCents: 1, shares: [] }],
    [
      'parte inválida',
      'finance.top-up-requested',
      { totalAmountInCents: 1, shares: [{ participantId: ana.id }] },
    ],
    [
      'comprovante enviado sem valor',
      'finance.receipt-sent',
      { receiptId: ana.id, participantId: ana.id, amountInCents: 0 },
    ],
    [
      'recusa sem motivo',
      'finance.receipt-rejected',
      { receiptId: ana.id, participantId: ana.id, amountInCents: 1, reason: '  ' },
    ],
    ['evento desconhecido', 'finance.unknown', {}],
  ])('recusa payload inválido: %s', (_, type, payload) => {
    expect(avisos(evento(type, payload), contatos)).toEqual({
      ok: false,
      error: 'payload-invalido',
    });
  });
});

describe('proximaTentativa', () => {
  const agora = new Date('2026-11-01T03:00:00Z');
  const minutos = (tentativas: number) =>
    (proximaTentativa(tentativas, agora).getTime() - agora.getTime()) / 60_000;

  it('dobra a espera a cada tentativa, até uma hora', () => {
    expect([1, 2, 3, 6, 7, 20].map(minutos)).toEqual([1, 2, 4, 32, 60, 60]);
  });
});
