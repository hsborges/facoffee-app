<p align="center"><img src="docs/design/facoffee-logo.svg" alt="FACOFFEE" width="240"></p>

Divisão de custos da copa da Faculdade de Computação (FACOM) de uma universidade federal.

> [!NOTE]
> Aplicação educativa, desenvolvida na disciplina Técnicas Avançadas de Desenvolvimento de Software para aplicar as técnicas e ferramentas vistas em aula. O problema é real, e as pessoas são [proto-personas](docs/produto/VISAO.md#pessoas), fictícias. O FACOFFEE é antes de tudo um exercício de engenharia: [Domain-Driven Design](docs/dominio/MODELOS.md), [arquitetura de serviços](docs/adr/0001-arquitetura-servicos.md) com [eventos](contracts/events/README.md), [TDD](AGENTS.md#tdd), [ADRs](docs/adr/README.md), [CI](.github/workflows/ci.yml) e [teste ponta a ponta](e2e/).

Professores e técnicos administrativos da FACOM dividem, por vontade própria, o custo do café e dos demais itens da copa. Um colega, o gestor, cobra, recebe, confere, compra, reembolsa e presta contas pelo WhatsApp, com anotações soltas e de memória. O FACOFFEE tira esse peso dele: organiza quem participa, quem pagou e quanto tem na caixinha, sem transformar o combinado entre colegas em cobrança formal.

> "Eu só quero manter as cotas da copa organizadas, com uma divisão justa, uma reserva para eventualidades e sem precisar ficar cobrando todo mundo o tempo inteiro." — Andrew, proto-persona do gestor da copa

## Como funciona

Cada participante escolhe um tipo de cota: **só café** ou **completa** (café, bolachas, chás e os demais itens). O gestor define o valor de cada tipo de cota antes de o ano começar, com base nos gastos do ano anterior. Se ele não definir, o do ano anterior se repete na virada e não muda mais; no primeiro ano de uso, dá para definir a qualquer momento. Todo mês, cada participante deve a cota do seu tipo. Tudo o que é pago entra na **caixinha**, e todo gasto sai dela. Quando a caixinha não dá conta, o gestor pede um **complemento**, dividido igualmente entre os participantes ativos.

Os termos seguem o [glossário](docs/dominio/GLOSSARIO.md).

## O que o FACOFFEE faz

**Para o participante**

- Entrar, trocar de tipo de cota (vale a partir do mês seguinte) e sair.
- Ver se está em dia, pendente ou com crédito, sem perguntar ao gestor.
- Ver o saldo da caixinha, o valor de cada tipo de cota do ano ao lado dos gastos do ano anterior por tipo de gasto, e a caixinha do ano: o que entrou, o que saiu com cada tipo de gasto e quanto sobrou.
- Registrar um gasto com o tipo e a nota e, se pagou do próprio bolso, receber o reembolso.
- Ver a chave PIX da copa, enviar o comprovante ao gestor e acompanhar se foi confirmado ou recusado.
- Receber avisos por e-mail: cota devida, pagamento recebido, complemento solicitado, reembolso feito, comprovante recusado, com o motivo, e o lembrete de quem está pendente.

**Para o gestor**

- Ver todos os participantes, com crédito e pendências.
- Receber pagamentos por PIX (com comprovante) ou em dinheiro, ou confirmar o comprovante enviado pelo participante, corrigindo o valor se preciso, avisado por e-mail de cada comprovante enviado. O que for pago a mais vira crédito e abate as próximas cotas sozinho.
- Reembolsar gastos, solicitar complemento e definir o valor da cota, com os gastos do ano atual e do anterior à vista.
- Desativar e reativar o acesso de um participante.

**Sozinho**

- No início de cada mês, a cota de cada participante fica devida, e quem não tem crédito para ela é avisado por e-mail.
- A partir do dia 10, cada participante ativo que está pendente recebe um lembrete por mês, sem o gestor cobrar.
- No início do ano, sem valor definido pelo gestor, repete-se o do ano anterior.

O acesso é pelo login da universidade.

## Princípios

1. Continua um combinado entre colegas: voluntário, sem multa e sem juros.
2. Não dá mais trabalho a ninguém do que antes do FACOFFEE.
3. Ninguém é exposto: cada participante vê só a própria situação; a lista de pendentes é só do gestor.
4. Só o gestor registra pagamento: o comprovante enviado pelo participante vale quando o gestor confirma.
5. A caixinha é de todos: o saldo e os gastos ficam visíveis a todos.
6. Lembra sem pressionar: o lembrete vai só a quem está pendente e só com a própria situação.
7. O consumo não é medido nem controlado.

Fora do escopo: controle de consumo ou de estoque, multa, bloqueio, lista pública de pendentes e cobrança automática (débito, link de pagamento). Detalhes, métricas de sucesso e questões em aberto na [visão de produto](docs/produto/VISAO.md).

## Estágio

O que esta página descreve está pronto, com um teste ponta a ponta por funcionalidade, e roda no [ambiente local](CONTRIBUTING.md#ambiente). Não há configuração de produção ([ADR 0038](docs/adr/0038-compose-so-de-desenvolvimento.md)). O que falta está nas [issues abertas](../../issues).

## Documentação

- [Documentação](docs/README.md): produto, domínio, requisitos, arquitetura, ADRs e design
- [Requisitos](docs/requisitos/README.md): funcionalidades e regras de negócio em BDD, rastreadas por ID até os testes
- [Contribuindo](CONTRIBUTING.md): estrutura, ambiente local, comandos, branch e PR, commits
- [Práticas de engenharia](AGENTS.md): fluxo, versionamento, TDD, DDD, ADRs e estilo

## Licença

[MIT](LICENSE). As fontes Inter e Montserrat, usadas nas telas, seguem a SIL Open Font License ([licenças](infra/keycloak/themes/facoffee/login/resources/fonts/)).
