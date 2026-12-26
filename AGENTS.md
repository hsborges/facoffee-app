# AGENTS.md

Práticas de engenharia do FACOFFEE. Valem para pessoas e agentes de IA.

## Fluxo de trabalho — GitHub flow

- `main` está sempre estável e pronta para deploy.
- Todo trabalho parte de uma branch curta criada a partir de `main` (ex.: `feat/32-entrada-na-copa`, `fix/41-partes-do-complemento`).
- Toda mudança entra via Pull Request vinculado à issue (`Closes #N`), com CI verde, que o GitHub exige.
- Quem revisa é outra pessoa: ninguém aprova a própria PR. É um combinado; o GitHub não o exige.
- Nunca faça commit direto em `main`.

## Commits — Conventional Commits

Formato: `<tipo>(<escopo opcional>): <descrição>`.

- Tipos: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, `build`, `perf`, `style`.
- Escopo: o contexto ou pasta afetada (ex.: `participacao`, `financeiro`, `gateway`, `web`).
- Mudança incompatível: `!` após o tipo (`feat!:`) e/ou rodapé `BREAKING CHANGE:`.
- Descrição no imperativo, minúscula, sem ponto final.

## Versionamento — SemVer

`MAJOR.MINOR.PATCH`, derivado dos commits:

- `fix` → PATCH
- `feat` → MINOR
- `BREAKING CHANGE` / `!` → MAJOR

Contratos de eventos em `contracts/events/` também seguem SemVer: mudança incompatível exige nova versão major do contrato.

## TDD

- Ciclo red → green → refactor: escreva o teste que falha antes do código de produção.
- Todo `feat` e `fix` vem acompanhado de teste; um `fix` começa por um teste que reproduz o bug. A exceção é o ajuste só visual no `web/` (cor, espaço, alinhamento), conferido na tela, no celular e no desktop.
- Teste o comportamento do domínio, não detalhes de implementação.
- O teste que verifica uma regra de negócio cita o ID dela no nome (ver [Requisitos e regras de negócio](#requisitos-e-regras-de-negócio)).

## Domain-Driven Design

- Use a linguagem ubíqua de [docs/dominio/GLOSSARIO.md](docs/dominio/GLOSSARIO.md) em código, testes, commits e issues.
- Respeite os contextos delimitados de [docs/dominio/MODELOS.md](docs/dominio/MODELOS.md): cada serviço em `services/` é um contexto, menos o agendador, que só dispara gatilhos de tempo; não compartilhe modelos nem bancos entre eles.
- Contextos se comunicam por eventos de domínio (`contracts/events/`). As exceções são três, em rotas REST internas, que o gateway não expõe: os gatilhos do agendador ([ADR 0017](docs/adr/0017-gatilhos-de-tempo-do-agendador.md)), os contatos, que Notificação busca em Usuário ([ADR 0020](docs/adr/0020-envio-de-e-mails-da-notificacao.md)), e os pendentes, que ela busca em Financeiro ([ADR 0027](docs/adr/0027-lembrete-aos-pendentes.md)). Exceção nova pede um ADR.
- Regras de negócio ficam no domínio, livres de framework, banco e I/O; infraestrutura fica nas bordas.

## Requisitos e regras de negócio

`docs/requisitos/` é a fonte única dos requisitos e das regras de negócio, em BDD e rastreados por ID até os testes ([ADR 0032](docs/adr/0032-requisitos-rastreaveis-em-bdd.md)). Índice em [docs/requisitos/README.md](docs/requisitos/README.md).

- IDs: `RF-<CTX>-NN` (funcionalidade), `RN-<CTX>-NN` (regra de negócio), `RNF-NN` (não funcional); `<CTX>` é `PAR`, `FIN`, `USU`, `NOT`, `AGE` ou `WEB`. Numeração sequencial por contexto, nunca reutilizada.
- Um arquivo por funcionalidade, na subpasta do contexto, com as suas regras dentro; regra usada por mais de uma funcionalidade fica na principal, e as demais apontam para ela.
- Cada regra tem um ou mais `Cenário` em Gherkin em português, só com termos do glossário.
- **Regra nova ou alterada atualiza `docs/requisitos/` e o índice no mesmo PR**, e tem ao menos um teste que cita o ID no nome (`it('RN-FIN-07: ...')`). Regra fora do sistema, ou ainda não implementada, leva `- Verificação: revisão` com o motivo.
- **Funcionalidade nova vem com o seu spec em `e2e/`**, o teste de aceitação dela ([ADR 0033](docs/adr/0033-e2e-como-teste-de-aceitacao-da-funcionalidade.md)): mesmo caminho do arquivo em `docs/requisitos/`, trocando `.md` por `.spec.ts`, com o ID no `test.describe('RF-PAR-01 Entrar na copa', ...)` e um teste por regra observável de ponta a ponta, começando pelo ID. Os elementos são achados pelo `data-testid` (português, kebab-case, termos do glossário), e o estado pelos atributos `data-*`, nunca pelo texto, rótulo ou papel; o que se repete, como as linhas de uma tabela, é filtrado pelos dados do próprio teste (o nome, o valor).
- Antes de implementar, leia as regras da funcionalidade; mudança de comportamento que contraria um cenário é mudança de regra, e o cenário muda junto.
- Regra que deixa de valer é removida do arquivo e do índice; o ID não volta a ser usado.
- A regra aponta para o seu termo e a sua origem; o glossário e MODELOS.md não citam regras: termo novo entra no glossário, regra nova entra em `docs/requisitos/`.
- `pnpm lint` falha com ID fora do formato ou duplicado, ID citado em teste que não existe, arquivo com regras sem exatamente uma funcionalidade, índice desatualizado, funcionalidade sem spec em `e2e/`, regra sem teste ou regra sem `Cenário`; `node scripts/check-requisitos.ts --matriz` gera a matriz de rastreabilidade.
- Issue e PR citam os IDs afetados nos campos **Requisitos** e **Requisitos afetados**.

## Decisões — ADRs

- Toda decisão importante gera um ADR em `docs/adr/`, no mesmo PR da mudança: escolha de stack, biblioteca ou serviço externo, padrão arquitetural, limites entre contextos, formato de contratos, persistência, segurança.
- Na dúvida se é importante: se for cara de reverter ou afetar mais de um contexto, escreva o ADR.
- Um arquivo por decisão: `NNNN-titulo-em-kebab-case.md`, numeração sequencial (`0001`, `0002`, ...).
- ADR aceito não muda de decisão. Para mudá-la, crie um novo ADR e, no mesmo PR, marque o antigo, no arquivo e no índice, como `Substituído por NNNN` ou, se só parte mudar, `Aceito; <parte> substituída por NNNN` (`ampliada por NNNN`, se o novo só abre uma exceção).
- Nome, link, comando e grafia de um ADR aceito podem ser corrigidos quando a decisão continua a mesma.
- Mantenha o índice em `docs/adr/README.md` (número, título e status) atualizado no mesmo PR.
- Commit com tipo `docs(adr)`.

Formato:

```markdown
# NNNN. Título

- Status: Proposto | Aceito | Aceito; <parte> substituída por NNNN | Substituído por NNNN
- Data: AAAA-MM-DD

## Contexto
Problema e forças em jogo.

## Decisão
O que foi decidido.

## Consequências
Ganhos, custos e riscos.
```

## Estilo — funcional antes de OOP

- Prefira funções puras e dados imutáveis (`readonly`, `const`, sem mutação de argumentos).
- Modele o domínio com tipos (`type`, uniões discriminadas) e funções, em vez de classes e herança.
- Componha funções pequenas; isole efeitos colaterais (I/O, tempo, aleatoriedade) nas bordas.
- Trate erros esperados como valores de retorno (ex.: `Result`), não com exceções.
- Use classes só quando uma biblioteca ou framework exigir.

## Rotas HTTP

Regras de nomenclatura das rotas públicas ([ADR 0016](docs/adr/0016-nomenclatura-das-rotas-http.md)):

- Em português, minúsculas, kebab-case, sem acento.
- Recursos (leituras) são substantivos no singular: `GET /api/usuario`, `GET /api/usuario/eu`.
- Comandos são `POST` com verbo no infinitivo, em voz ativa, como sub-recurso: `POST /api/<contexto>/{id}/<verbo>` (ex.: `desativar`, `reativar`) ou, sobre o usuário logado, `POST /api/<contexto>/<verbo>` (ex.: `entrar`, `sair`).
- O verbo, e o complemento quando houver, vem da linguagem ubíqua ([docs/dominio/GLOSSARIO.md](docs/dominio/GLOSSARIO.md)): `trocar-tipo-de-cota`, `definir-valor-da-cota`.
- Eventos continuam no passado e em inglês ([ADR 0006](docs/adr/0006-contratos-dos-eventos-em-ingles.md)); a regra vale só para rotas HTTP.

Status e códigos de erro ([ADR 0035](docs/adr/0035-normalizacao-da-api-publica.md)):

- 400: pedido malformado; 401: sem autenticação; 403: sem permissão; 404: o recurso não existe, ou a pessoa não pode vê-lo; 409: uma regra de negócio recusa o pedido.
- O erro vai em `{ "error": "<código>" }`, em português, kebab-case, específico do recurso: `nao-autenticado`, `comprovante-nao-encontrado`, `erro-interno`.
- Comando responde 204, ou 201 com `{ id }` só quando outra rota recebe esse id.

## Idioma

- TSDoc e comentários do TypeScript em inglês, com os termos do glossário em português.
- Nomes no código: em português no domínio e nas telas, com os termos do glossário (`pedirEntrada`, `valorEmCentavos`); em inglês na infraestrutura, como no [template](templates/service/README.md) (`connectDatabase`, `createLogger`).
- Nome de teste e comentário de CSS e de configuração seguem o idioma do arquivo; arquivo novo, o dos vizinhos.
- Telas, documentação, commits, issues e PRs em português.

## Documentação

- Cada documento cita só os que vêm antes dele: visão de produto, glossário, modelos, requisitos e, por último, Design System e protótipo ([ADR 0040](docs/adr/0040-precedencia-entre-os-documentos.md)). Ficam fora dessa ordem os ADRs e a **Origem** de um requisito, que pode ser qualquer documento.
- Todo export em `src/` tem comentário TSDoc (`/** ... */`) logo acima, verificado por `pnpm lint` ([ADR 0010](docs/adr/0010-tsdoc-obrigatorio-nos-exports.md)).
- Rota pública nova ou alterada atualiza `gateway/openapi.yaml` no mesmo PR ([ADR 0009](docs/adr/0009-openapi-da-api-publica.md)). Esse documento é público: descreve só o contrato, sem conhecimento, detalhes ou decisões internas (ADRs, serviços, infraestrutura, claims).

## Protótipo

O canvas [FACOFFEE Design](https://claude.ai/artifact/7ypfHujXYVCwRNjhknVJXb) é a fonte das telas e acompanha o `web/` ([docs/design/PROTOTYPE.md](docs/design/PROTOTYPE.md)).

- Mudança visível em `web/` (tela, campo, texto, fluxo, navegação) atualiza o canvas no mesmo PR: a artboard da tela no celular e a do desktop.
- Tela nova vira artboard nova, nas duas larguras e na fileira da sua visão; tela removida sai do canvas.
- Mudança grande de tela começa por uma proposta no canvas, antes do código.
- Antes de publicar, leia a versão atual do canvas e edite sobre ela: alguém pode ter mudado a página.
- O canvas não é exportado para o repositório (PDF, imagem): o link é a referência.
- O que o canvas mostra e a API ainda não devolve fica em *O que ficou de fora* de [PROTOTYPE.md](docs/design/PROTOTYPE.md); decisão nova do protótipo entra em *O que muda*.
- O PR que muda tela cita as artboards atualizadas; sem acesso ao canvas, diz no PR o que ficou para atualizar.
