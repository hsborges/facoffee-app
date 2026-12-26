# Contribuindo

Como desenvolver no FACOFFEE. O [README](README.md) apresenta o problema e as técnicas; as práticas completas (TDD, DDD, ADRs, estilo) estão em [AGENTS.md](AGENTS.md). Antes de mexer no domínio, leia a [visão de produto](docs/produto/VISAO.md), o [glossário](docs/dominio/GLOSSARIO.md), os [modelos de domínio](docs/dominio/MODELOS.md) e os [requisitos](docs/requisitos/README.md) da funcionalidade.

## Arquitetura

Um serviço por contexto delimitado, cada um com o próprio banco ([ADR 0001](docs/adr/0001-arquitetura-servicos.md), [diagrama](docs/arquitetura/visao-geral-v2.png)). Os contextos se falam por eventos de domínio no RabbitMQ, publicados por outbox e consumidos de forma idempotente. As exceções são três, em rotas REST internas, que o gateway não expõe: os gatilhos do agendador ([ADR 0017](docs/adr/0017-gatilhos-de-tempo-do-agendador.md)), os contatos, que Notificação busca em Usuário ([ADR 0020](docs/adr/0020-envio-de-e-mails-da-notificacao.md)), e os pendentes, que ela busca em Financeiro ([ADR 0027](docs/adr/0027-lembrete-aos-pendentes.md)). O API Gateway é o único ponto aberto: valida o token OIDC, roteia `/api/<contexto>/...` para os serviços e serve o web e a documentação da API.

| Pasta | Conteúdo |
|---|---|
| `services/usuario/` | Contexto Usuário: acesso pelo login da universidade (Keycloak) |
| `services/participacao/` | Contexto Participação: Participante, Tipo de cota, Cota |
| `services/financeiro/` | Contexto Financeiro: Pagamento, Gasto, Caixinha, Complemento |
| `services/notificacao/` | Avisos por e-mail |
| `services/agendador/` | Gatilhos de início do mês e do ano e lembrete aos pendentes |
| `contracts/events/` | Contratos dos eventos de domínio (JSON Schema e AsyncAPI) |
| `templates/service/` | Template de serviço (camadas, outbox, consumidor idempotente) |
| `gateway/` | API Gateway e OpenAPI da API pública |
| `web/` | FACOFFEE web |
| `infra/` | Ambiente local (docker compose, Keycloak, RabbitMQ, bancos, arquivos, e-mail) |
| `e2e/` | Teste ponta a ponta: um spec por funcionalidade, espelhando `docs/requisitos/` |
| `scripts/` | Scripts da raiz (verificação de TSDoc e dos requisitos) |
| `docs/` | Produto, domínio, requisitos, arquitetura, ADRs e design ([índice](docs/README.md)) |

Cada pasta tem um README com rotas, eventos publicados e consumidos e configuração, menos `e2e/` e `scripts/`. Os serviços seguem as camadas do [template](templates/service/README.md): `domain/` (funções puras), `application/` (casos de uso), `infra/` (banco, mensageria) e `api/` (rotas HTTP). O agendador, que só dispara gatilhos, não tem camadas.

## Stack

TypeScript (`strict`, ESM) em Node.js 24, monorepo com pnpm workspaces. Hono, Drizzle e PostgreSQL, RabbitMQ, Traefik no gateway, React com Vite no web, Vitest, Playwright e Biome. Detalhes e motivos no [ADR 0002](docs/adr/0002-stack.md) e nos [demais ADRs](docs/adr/README.md).

## Ambiente

Node.js 24 e pnpm (versão fixada em `package.json`, via Corepack). No Windows, use o WSL.

```sh
corepack enable pnpm
pnpm install
```

Do Node.js 25 em diante, o Corepack não vem junto: rode antes `npm install -g corepack`.

Para rodar o FACOFFEE inteiro, com Docker:

```sh
cd infra
docker compose -f docker-compose.dev.yml up -d --wait --build
```

O ambiente sobe sem dados. No primeiro uso:

1. Abra http://localhost. Em https://localhost o certificado é autoassinado, e o navegador avisa.
2. Entre com `gestor`/`gestor`, escolha *Como gestor* e defina, em *Valor da cota*, o valor de cada tipo de cota. Ele vale para o ano e não muda.
3. Em outra janela, anônima, entre com `participante`/`participante` e peça a entrada na copa.
4. A cota só fica devida no próximo disparo do agendador, que é de hora em hora. Para não esperar, rode em `infra/`: `docker compose -f docker-compose.dev.yml restart agendador`.
5. O e-mail da cota sai no disparo seguinte (reinicie outra vez), a partir das 8h de Brasília, e chega ao Mailpit, em http://localhost:8025.

Para registrar gastos, o gestor também precisa ter entrado na copa. A documentação da API (Swagger) fica em http://localhost/docs e pede um token para chamar as rotas; o [README do gateway](gateway/README.md) diz como obter.

Com `docker compose -f docker-compose.dev.yml up --watch`, cada serviço é refeito ao mudar o seu código. Outras portas para o gateway, demais endereços, credenciais e o realm do Keycloak no [README da infra](infra/README.md); o web com recarga automática (`pnpm --filter @facoffee/web dev`) no [README do web](web/README.md).

## Comandos (na raiz)

| Comando | O que faz |
|---|---|
| `pnpm lint` | Lint e formatação (Biome), TSDoc nos exports (`scripts/check-tsdoc.ts`) e requisitos rastreados (`scripts/check-requisitos.ts`), sem alterar arquivos. `node scripts/check-requisitos.ts --matriz` gera a matriz de rastreabilidade |
| `pnpm format` | Corrige lint e formatação |
| `pnpm test` | Testes (Vitest) de todos os workspaces, menos os de integração |
| `pnpm test:integration` | Testes de integração dos serviços com banco e do template, contra o PostgreSQL, o RabbitMQ, o SeaweedFS e o Mailpit do [ambiente local](#ambiente), que precisam estar no ar. Roda um workspace por vez: todos usam o mesmo RabbitMQ, e um receberia os eventos do outro. Grava no banco de desenvolvimento |
| `pnpm test:e2e` | Teste ponta a ponta com Playwright ([`e2e/`](e2e/), [ADR 0023](docs/adr/0023-teste-ponta-a-ponta-com-playwright.md)), o teste de aceitação de cada funcionalidade ([ADR 0033](docs/adr/0033-e2e-como-teste-de-aceitacao-da-funcionalidade.md)); uma regra só: `pnpm test:e2e --grep "RN-PAR-02"`. Roda no computador e, nos testes das telas (`@celular`), num celular de 320 px ([ADR 0028](docs/adr/0028-mobile-first.md)). Sobe uma stack própria com Testcontainers ([`infra/docker-compose.test.yml`](infra/docker-compose.test.yml), em portas aleatórias, ao lado da stack local) e a remove no fim; os logs ficam em `test-results/compose.log`. Precisa do Docker; na primeira vez, `pnpm exec playwright install chromium` |
| `pnpm build` | Build (TypeScript) de todos os workspaces, que também confere os tipos dos testes |

Num workspace só: `pnpm --filter @facoffee/financeiro test`.

Workspaces: `services/*`, `templates/*`, `web`, `contracts` e `gateway`, declarados em `pnpm-workspace.yaml`. Cada um tem `tsconfig.json` estendendo `tsconfig.base.json`.

## Antes do PR

- **Teste primeiro:** todo `feat` e `fix` tem teste; um `fix` começa pelo teste que reproduz o bug. Ajuste só visual no `web/` é conferido na tela.
- **Requisitos:** regra de negócio nova ou alterada atualiza [`docs/requisitos/`](docs/requisitos/README.md) e o índice no mesmo PR, com ao menos um teste que cita o ID no nome (`it('RN-FIN-07: ...')`) ou a marca `Verificação: revisão` ([ADR 0032](docs/adr/0032-requisitos-rastreaveis-em-bdd.md)); funcionalidade nova vem com o seu spec em `e2e/`, no caminho espelhado ([ADR 0033](docs/adr/0033-e2e-como-teste-de-aceitacao-da-funcionalidade.md)). O `pnpm lint` confere. Cite os IDs em **Requisitos afetados** no PR.
- **TSDoc:** todo export em `src/` tem comentário `/** ... */` ([ADR 0010](docs/adr/0010-tsdoc-obrigatorio-nos-exports.md)); o `pnpm lint` confere.
- **Rotas HTTP:** nomes em português, pelo [ADR 0016](docs/adr/0016-nomenclatura-das-rotas-http.md); status e códigos de erro, pelo [ADR 0035](docs/adr/0035-normalizacao-da-api-publica.md). Rota pública nova ou alterada atualiza [`gateway/openapi.yaml`](gateway/openapi.yaml) ([ADR 0009](docs/adr/0009-openapi-da-api-publica.md)).
- **Eventos:** contratos em [`contracts/events/`](contracts/events/), em inglês, com os nomes da tabela do [glossário](docs/dominio/GLOSSARIO.md#nomes-nos-contratos-de-eventos) ([ADR 0006](docs/adr/0006-contratos-dos-eventos-em-ingles.md)). Mudança incompatível vira nova versão major do contrato.
- **Decisões:** decisão importante (stack, padrão, limites entre contextos, contratos, persistência, segurança) gera um ADR em [`docs/adr/`](docs/adr/README.md) no mesmo PR, com o índice atualizado.
- **Domínio:** termo novo entra primeiro no glossário.

## Fluxo de branch e PR (GitHub flow)

1. Crie uma branch curta a partir de `main`: `feat/32-entrada-na-copa`, `fix/41-partes-do-complemento`.
2. Abra um Pull Request para `main` vinculado à issue (`Closes #N`).
3. O merge exige CI verde, e o GitHub confere. A revisão é um combinado, que ele não confere: ninguém aprova a própria PR. `main` é protegida: nada de commit direto.

A CI ([ADR 0024](docs/adr/0024-ci-no-github-actions.md)) roda `pnpm lint`, os testes dos contratos e dos scripts da raiz e, só nos workspaces afetados, testes e build. Integração, ponta a ponta e imagens Docker não rodam na CI: antes do PR, rode localmente `pnpm test:integration` quando mexer no banco ou na mensageria, e `pnpm test:e2e` quando mexer no fluxo de eventos ou nas telas do web.

## Conventional Commits

`<tipo>(<escopo opcional>): <descrição>`

- Tipos: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, `build`, `perf`, `style`.
- Escopo: contexto ou pasta (`participacao`, `financeiro`, `gateway`, `web`).
- Descrição no imperativo, minúscula, sem ponto final.
- Mudança incompatível: `feat!:` e/ou rodapé `BREAKING CHANGE:`.

Exemplos:

```text
feat(participacao): registra entrada de participante
fix(financeiro): divide o complemento sem perder centavos
docs(adr): registra stack do back-end
```

## Usar em outra turma ou instituição

O que trocar numa cópia:

- **Nomes da Faculdade de Computação (FACOM) e da disciplina:** no web, [`inicial.tsx`](web/src/inicial.tsx); nos documentos, o [README](README.md) e as tabelas de abertura do [glossário](docs/dominio/GLOSSARIO.md), dos [modelos](docs/dominio/MODELOS.md) e da [visão de produto](docs/produto/VISAO.md). `git grep -e FACOM -e 'Técnicas Avançadas'` mostra os demais lugares.
- **Login:** no gateway, as variáveis `OIDC_*` do [compose](infra/docker-compose.dev.yml); ele lê os papéis em `realm_access`, formato do Keycloak, e outro provedor pede mudança em [`app.ts`](gateway/src/app.ts). No web, as variáveis `VITE_OIDC_*` só valem no `pnpm dev`; na imagem, vale o padrão de [`main.tsx`](web/src/main.tsx).
- **Fuso das regras** ([ADR 0039](docs/adr/0039-horario-de-brasilia-e-fuso-do-navegador.md)), se não for o de Brasília: `America/Sao_Paulo`, em [Participação](services/participacao/src/domain/calendario.ts), [Financeiro](services/financeiro/src/domain/caixinha.ts), [Notificação](services/notificacao/src/domain/lembrete.ts) e no [web](web/src/formato.ts).
- **Chave PIX:** a variável `CHAVE_PIX` de Financeiro, no [compose](infra/docker-compose.dev.yml).
- **Protótipo:** o canvas só abre para o time do FACOFFEE no Claude. Crie um a partir das telas do `web/` e troque o link em [PROTOTYPE.md](docs/design/PROTOTYPE.md) e no [AGENTS.md](AGENTS.md#protótipo), ou tire de lá a regra de atualizá-lo.
- **GitHub:** a proteção da `main`, com o check `ci` obrigatório, as issues e os milestones não são arquivos e precisam ser refeitos.
