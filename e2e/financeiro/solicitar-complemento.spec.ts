import type { Page } from '@playwright/test';
import {
  confirmarAcao,
  entrarNoFacoffee,
  expect,
  feito,
  lerApi,
  naTelaDoGestor,
  novoUsuario,
  pedirEntrada,
  reais,
  receberEmDinheiro,
  type Situacao,
  test,
} from '../apoio.ts';

// Leitura *Crédito e pendentes* of every participante, by id, with the gestor's session. The page
// lists only who is a usuário, so it cannot tell who Financeiro counts as participando.
const creditoEPendentes = async (gestor: Page) =>
  new Map((await lerApi<Situacao[]>(gestor, '/api/financeiro/participante')).map((s) => [s.id, s]));

const saldo = (s?: Situacao) => (s ? s.creditoEmCentavos - s.pendenciaEmCentavos : Number.NaN);

test.describe('RF-FIN-05 Solicitar complemento', () => {
  test('RN-FIN-28, RN-FIN-16, RN-FIN-17: o complemento é dividido em partes iguais entre os participantes ativos, e cada parte é abatida do crédito ou fica pendente', async ({
    browser,
  }) => {
    const gestor = await entrarNoFacoffee(browser, 'gestor', 'gestor');
    const novoParticipante = async () => {
      const pessoa = await novoUsuario();
      const participante = await entrarNoFacoffee(browser, pessoa.usuario);
      await pedirEntrada(participante, pessoa.usuario);
      await naTelaDoGestor(gestor, pessoa.nome);
      return { pessoa, participante };
    };
    const ana = await novoParticipante();
    const bia = await novoParticipante();
    await receberEmDinheiro(gestor, ana.pessoa.nome, '30,00');

    const antes = await creditoEPendentes(gestor);
    const ativos = [...antes.values()].filter((s) => s.participando).length;
    const parte = 150;
    const total = ((parte * ativos) / 100).toFixed(2);
    await test.step(`Gestor solicita complemento de R$ ${total} para ${ativos} ativos`, async () => {
      await gestor.goto('/gastos/solicitar-complemento');
      const solicitacao = gestor.getByTestId('solicitacao-de-complemento');
      await solicitacao.getByTestId('valor').fill(total);
      await solicitacao.getByTestId('solicitar-complemento').click();
      await confirmarAcao(gestor);
      await feito(gestor);
    });

    await test.step(`Cada um dos ${ativos} ativos deve R$ 1,50 a mais, e os inativos nada`, async () => {
      const depois = await creditoEPendentes(gestor);
      for (const [id, situacao] of antes) {
        expect(saldo(depois.get(id)), id).toBe(
          saldo(situacao) - (situacao.participando ? parte : 0),
        );
      }
    });
    await test.step('Quem tinha crédito continua com crédito; quem não tinha fica pendente', async () => {
      for (const { participante, situacao } of [
        { ...ana, situacao: 'credito' },
        { ...bia, situacao: 'pendente' },
      ]) {
        await participante.reload();
        await expect(participante.getByTestId('complemento')).toContainText(reais('1,50'));
        await expect(participante.getByTestId(situacao)).toBeVisible();
      }
    });
  });
});
