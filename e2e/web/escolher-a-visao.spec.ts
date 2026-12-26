import {
  abrirConta,
  entrarNoFacoffee,
  expect,
  novoUsuario,
  pagina,
  paginasDoMenu,
  semRolagemHorizontal,
  test,
} from '../apoio.ts';

const DO_PARTICIPANTE = ['minha-situacao', 'caixinha'];
const DO_GESTOR = ['participantes', 'gastos', 'caixinha', 'valor-da-cota'];

test.describe('RF-WEB-01 Escolher a visão', () => {
  test('RN-WEB-01: cada visão mostra só as páginas dela', { tag: '@celular' }, async ({
    browser,
  }) => {
    const participante = await entrarNoFacoffee(browser, 'gestor', 'participante');
    await test.step('Visão do participante: Minha situação e Caixinha', async () => {
      expect(await paginasDoMenu(participante)).toEqual(DO_PARTICIPANTE);
      // The gestor desativa the own access only in the visão do participante.
      const conta = await abrirConta(participante);
      await expect(conta.getByTestId('ir-desativar-meu-acesso')).toBeVisible();
    });

    const gestor = await entrarNoFacoffee(browser, 'gestor', 'gestor');
    await test.step('Visão do gestor: Participantes, Gastos, Caixinha e Valor da cota', async () => {
      expect(await paginasDoMenu(gestor)).toEqual(DO_GESTOR);
      const conta = await abrirConta(gestor);
      await expect(conta.getByTestId('ir-desativar-meu-acesso')).toHaveCount(0);
      await gestor.keyboard.press('Escape');
      await gestor.getByTestId('menu-gastos').click();
      await expect(pagina(gestor, 'gastos')).toBeVisible();
      await gestor.getByTestId('ir-ao-inicio').click();
      await expect(pagina(gestor, 'participantes')).toBeVisible();
    });
  });

  test('RN-WEB-02: o gestor escolhe a visão ao entrar e troca quando quiser', {
    tag: '@celular',
  }, async ({ browser }) => {
    // The choice comes before any page: entrarNoFacoffee makes it.
    const gestor = await entrarNoFacoffee(browser, 'gestor', 'participante');
    for (const [visao, inicio] of [
      ['gestor', 'participantes'],
      ['participante', 'minha-situacao'],
    ] as const)
      await test.step(`Pelo menu da conta, troca para a visão do ${visao}`, async () => {
        const conta = await abrirConta(gestor);
        await semRolagemHorizontal(gestor);
        await conta.getByTestId('trocar-visao').click();
        await expect(conta).toBeHidden();
        await expect(pagina(gestor, inicio)).toBeVisible();
      });
  });

  test('RN-WEB-03: quem não é gestor fica sempre na visão do participante', {
    tag: '@celular',
  }, async ({ browser }) => {
    const pessoa = await novoUsuario();
    // Without a visão to choose, it goes straight to Minha situação.
    const participante = await entrarNoFacoffee(browser, pessoa.usuario);

    await test.step('Vê só as páginas do participante, sem a troca de visão', async () => {
      expect(await paginasDoMenu(participante)).toEqual(DO_PARTICIPANTE);
      const conta = await abrirConta(participante);
      await expect(conta).toContainText(pessoa.nome);
      await expect(conta.getByTestId('trocar-visao')).toHaveCount(0);
      await expect(conta.getByTestId('sair')).toBeVisible();
      await expect(conta.getByTestId('ir-desativar-meu-acesso')).toBeVisible();
      await participante.keyboard.press('Escape');
      await expect(conta).toBeHidden();
    });
    await test.step('Página do gestor aberta pelo endereço: não encontrada', async () => {
      await participante.goto('/gastos');
      await expect(pagina(participante, 'nao-encontrada')).toBeVisible();
      await participante.getByTestId('ir-ao-inicio').click();
      await expect(pagina(participante, 'minha-situacao')).toBeVisible();
    });
  });

  test('RN-WEB-04: a página aberta pelo endereço mantém a visão escolhida, a menos que seja só da outra', async ({
    browser,
  }) => {
    const gestor = await entrarNoFacoffee(browser, 'gestor', 'participante');
    await test.step('A Caixinha, das duas visões, mantém a do participante', async () => {
      await gestor.goto('/caixinha');
      await expect(pagina(gestor, 'caixinha')).toBeVisible();
      expect(await paginasDoMenu(gestor)).toEqual(DO_PARTICIPANTE);
    });
    await test.step('Gastos, só do gestor, leva à visão dele', async () => {
      await gestor.goto('/gastos');
      await expect(pagina(gestor, 'gastos')).toBeVisible();
      expect(await paginasDoMenu(gestor)).toEqual(DO_GESTOR);
    });
    await test.step('A Caixinha do menu continua na visão do gestor', async () => {
      await gestor.getByTestId('menu-caixinha').click();
      await expect(pagina(gestor, 'caixinha')).toBeVisible();
      expect(await paginasDoMenu(gestor)).toEqual(DO_GESTOR);
    });
  });
});
