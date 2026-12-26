import {
  chamarApi,
  comDados,
  cotas,
  entrarNoFacoffee,
  expect,
  garantirValorDaCota,
  iniciarOMes,
  naTelaDoGestor,
  novoUsuario,
  participando,
  pedirEntrada,
  pedirSaida,
  reais,
  recarregarAte,
  semRolagemHorizontal,
  test,
} from '../apoio.ts';

test.describe('RF-PAR-01 Entrar na copa', () => {
  test('RN-PAR-01: quem entra escolhe um tipo de cota', { tag: '@celular' }, async ({
    browser,
  }) => {
    const pessoa = await novoUsuario();
    const participante = await entrarNoFacoffee(browser, pessoa.usuario);
    await expect(participante.getByTestId('nao-participa')).toBeVisible();
    await semRolagemHorizontal(participante);
    await pedirEntrada(participante, pessoa.usuario, 'completa');
    await semRolagemHorizontal(participante);
    await naTelaDoGestor(await entrarNoFacoffee(browser, 'gestor', 'gestor'), pessoa.nome);
  });

  test('RN-PAR-02: quem já participa não entra de novo', async ({ browser }) => {
    const pessoa = await novoUsuario();
    const participante = await entrarNoFacoffee(browser, pessoa.usuario);
    await pedirEntrada(participante, pessoa.usuario);

    await test.step('A página não oferece mais a entrada', () =>
      expect(participante.getByTestId('pedir-entrada')).toHaveCount(0));
    await test.step('O pedido de entrada repetido é recusado', async () => {
      const repetido = await chamarApi(participante, 'POST /api/participacao/entrar', {
        tipoDeCota: 'completa',
      });
      expect(repetido).toMatchObject({ status: 409, corpo: { error: 'ja-participando' } });
      await participante.reload();
      await expect(participando(participante, 'so-cafe')).toBeVisible();
    });
  });

  test('RN-PAR-03: retornar é entrar de novo, com qualquer tipo de cota', async ({ browser }) => {
    const pessoa = await novoUsuario();
    const participante = await entrarNoFacoffee(browser, pessoa.usuario);
    const gestor = await entrarNoFacoffee(browser, 'gestor', 'gestor');
    await pedirEntrada(participante, pessoa.usuario, 'completa');
    await pedirSaida(participante, pessoa.usuario);
    await naTelaDoGestor(gestor, pessoa.nome, 'saiu');

    await pedirEntrada(participante, pessoa.usuario, 'so-cafe');
    await naTelaDoGestor(gestor, pessoa.nome);
  });

  test('RN-PAR-04: o gestor também pode participar da copa', async ({ browser }) => {
    const pessoa = await novoUsuario({ gestor: true });
    const gestor = await entrarNoFacoffee(browser, pessoa.usuario, 'participante');
    await garantirValorDaCota(gestor);
    await gestor.goto('/');
    await pedirEntrada(gestor, pessoa.usuario, 'completa');
    await naTelaDoGestor(gestor, pessoa.nome);

    await test.step('Deve a cota do mês como os demais: R$ 30,00', async () => {
      await iniciarOMes();
      await gestor.goto('/');
      await recarregarAte(gestor, cotas(gestor));
      await expect(cotas(gestor)).toContainText(reais('30,00'));
    });
  });

  test('RN-PAR-17: só o gestor vê quem participa e com qual tipo de cota', async ({ browser }) => {
    const pessoa = await novoUsuario();
    const participante = await entrarNoFacoffee(browser, pessoa.usuario);
    await pedirEntrada(participante, pessoa.usuario, 'completa');

    const gestor = await entrarNoFacoffee(browser, 'gestor', 'gestor');
    await test.step('O gestor vê o tipo de cota de quem participa', async () => {
      await gestor.goto('/participantes');
      const linha = comDados(gestor, 'participante', {
        participacao: 'participa',
        'tipo-de-cota': 'completa',
      });
      await recarregarAte(gestor, linha.filter({ hasText: pessoa.nome }));
    });
    await test.step('Um participante tenta ver todos: o pedido é recusado', async () => {
      const todos = await chamarApi(participante, 'GET /api/participacao/participante');
      expect(todos).toMatchObject({ status: 403, corpo: { error: 'sem-permissao' } });
    });
  });
});
