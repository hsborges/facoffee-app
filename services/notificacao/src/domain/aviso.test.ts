import { readFileSync } from 'node:fs';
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

// The examples of the contracts, so the avisos follow what Participação and Financeiro publish.
const exemplo = (contrato: string): Event =>
  JSON.parse(
    readFileSync(new URL(`../../../../contracts/events/${contrato}`, import.meta.url), 'utf8'),
  ).examples[0];
const valorDefinido = exemplo('participation.contribution-amount-set.v1.json');
const pagamento = exemplo('finance.payment-received.v1.json');
const complemento = exemplo('finance.top-up-requested.v1.json');
const reembolso = exemplo('finance.reimbursement-made.v1.json');
const enviado = exemplo('finance.receipt-sent.v1.json');
const recusado = exemplo('finance.receipt-rejected.v1.json');
const comPayload = (event: Event, payload: Record<string, unknown>): Event => ({
  ...event,
  payload: { ...(event.payload as object), ...payload },
});

const avisos = (event: Event, lista: readonly Contato[], gestores = [gestor]) => {
  const result = avisosDoEvento(event);
  return result.ok ? ok(enderecar(result.value, lista, gestores)) : result;
};

// Intl puts a non-breaking space after R$.
const reais = (texto: string) => texto.replaceAll('\u00a0', ' ');

describe('avisos', () => {
  it('Valor da cota definido ainda não avisa ninguém', () => {
    expect(avisos(valorDefinido, contatos)).toEqual({
      ok: true,
      value: { emails: [], semContato: [], semGestor: false },
    });
  });

  it('cumprimenta o participante pelo nome', () => {
    const result = avisos(pagamento, contatos);
    expect(result.ok && result.value.emails[0]?.texto).toMatch(/^Olá, Ana\./);
  });

  it('RN-NOT-02: Pagamento recebido avisa o participante, com a forma do pagamento', () => {
    const pix = avisos(pagamento, contatos);
    const cash = avisos(comPayload(pagamento, { method: 'cash' }), contatos);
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

  it('RN-NOT-03: Complemento solicitado avisa cada participante só da sua parte', () => {
    const result = avisos(complemento, contatos);
    const texto = (nome: string, parte: string) =>
      `Olá, ${nome}.\n\nO saldo da caixinha não é suficiente para os gastos, e o gestor solicitou um complemento de R$ 10,01, dividido entre os participantes ativos. A sua parte é de ${parte}.\n\nFACOFFEE\n`;
    expect(result.ok && result.value.emails.map((e) => ({ ...e, texto: reais(e.texto) }))).toEqual([
      {
        para: 'ana@facoffee.local',
        assunto: 'Complemento solicitado',
        texto: texto('Ana', 'R$ 5,01'),
      },
      {
        para: 'bia@facoffee.local',
        assunto: 'Complemento solicitado',
        texto: texto('Bia', 'R$ 5,00'),
      },
    ]);
  });

  it('RN-NOT-04: Reembolso feito avisa quem pagou o gasto do próprio bolso', () => {
    const result = avisos(reembolso, contatos);
    expect(result.ok && result.value.emails).toEqual([
      expect.objectContaining({ para: 'bia@facoffee.local', assunto: 'Reembolso feito' }),
    ]);
    expect(reais(result.ok ? (result.value.emails[0]?.texto ?? '') : '')).toContain(
      'O gestor fez o reembolso de R$ 45,90 do gasto que você pagou do próprio bolso.',
    );
  });

  it('RN-NOT-05: Comprovante enviado avisa cada gestor, com o nome de quem enviou e o valor', () => {
    const outro = { ...ana, id: gestor.id.replace('9e', '8e'), email: 'outro@facoffee.local' };
    const result = avisos(enviado, contatos, [gestor, outro]);
    expect(result.ok && result.value.emails.map((e) => [e.para, e.assunto])).toEqual([
      ['gestor@facoffee.local', 'Comprovante enviado'],
      ['outro@facoffee.local', 'Comprovante enviado'],
    ]);
    expect(reais(result.ok ? (result.value.emails[0]?.texto ?? '') : '')).toBe(
      'Olá, Gestor.\n\nBia enviou um comprovante de R$ 30,00 para você confirmar ou recusar no FACOFFEE.\n\nFACOFFEE\n',
    );
    const semNome = avisos(enviado, []);
    expect(semNome.ok && semNome.value.emails[0]?.texto).toContain('Um participante enviou');
  });

  it('RN-NOT-05: Comprovante enviado sem gestor conhecido não envia e-mail e avisa a falta', () => {
    expect(avisos(enviado, contatos, [])).toEqual({
      ok: true,
      value: { emails: [], semContato: [], semGestor: true },
    });
  });

  it('RN-NOT-06: Comprovante recusado avisa o participante do valor e do motivo', () => {
    const result = avisos(recusado, contatos);
    expect(result.ok && result.value.emails).toEqual([
      expect.objectContaining({ para: 'bia@facoffee.local', assunto: 'Comprovante recusado' }),
    ]);
    expect(reais(result.ok ? (result.value.emails[0]?.texto ?? '') : '')).toContain(
      'O gestor recusou o comprovante de R$ 30,00 que você enviou, e ele não conta como pagamento.\n\nMotivo: Não achei o PIX na conta.',
    );
  });

  it('separa quem não tem contato, sem e-mail', () => {
    expect(avisos(reembolso, [ana])).toEqual({
      ok: true,
      value: { emails: [], semContato: [bia.id], semGestor: false },
    });
  });

  it('cumprimenta sem nome quando o contato não tem nome', () => {
    const result = avisos(pagamento, [{ ...ana, nome: '' }]);
    expect(result.ok && result.value.emails[0]?.texto).toMatch(/^Olá\./);
  });

  it.each([
    ['valor zero', comPayload(pagamento, { amountInCents: 0 })],
    ['forma desconhecida', comPayload(pagamento, { method: 'boleto' })],
    ['participante sem uuid', comPayload(reembolso, { participantId: '1' })],
    ['complemento sem partes', comPayload(complemento, { shares: [] })],
    ['parte inválida', comPayload(complemento, { shares: [{ participantId: ana.id }] })],
    ['comprovante enviado sem valor', comPayload(enviado, { amountInCents: 0 })],
    ['recusa sem motivo', comPayload(recusado, { reason: '  ' })],
    ['evento desconhecido', { ...pagamento, type: 'finance.unknown' }],
  ])('recusa payload inválido: %s', (_, event) => {
    expect(avisos(event, contatos)).toEqual({ ok: false, error: 'payload-invalido' });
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
