# Infra local

docker compose com RabbitMQ, PostgreSQL (uma instância, um banco por serviço), Keycloak local (testes, mesmo protocolo OIDC do login da universidade), armazenamento de arquivos (SeaweedFS, S3) e servidor de e-mail de teste (Mailpit). Decisão em [ADR 0003](../docs/adr/0003-ambiente-local-docker-compose.md).

[`docker-compose.dev.yml`](docker-compose.dev.yml) é só para desenvolvimento: as credenciais são fixas, no próprio arquivo, e o PostgreSQL aceita conexões sem senha (`POSTGRES_HOST_AUTH_METHOD=trust`), sem `.env` ([ADR 0038](../docs/adr/0038-compose-so-de-desenvolvimento.md)).

```sh
cd infra
docker compose -f docker-compose.dev.yml up -d --wait --build
```

O PostgreSQL só cria os bancos e a regra de acesso sem senha num volume novo.

Para refazer o contêiner a cada mudança no código, suba com `docker compose -f docker-compose.dev.yml up --watch`: mudar um arquivo de `services/<contexto>/`, `gateway/` ou `web/` refaz a imagem daquele serviço e o recria (`develop.watch`). Não é recarga a quente: cada mudança leva alguns segundos de build. Para o web, `pnpm --filter @facoffee/web dev` é mais rápido ([README do web](../web/README.md)).

| Serviço | Endereço | Credenciais |
|---|---|---|
| [API Gateway](../gateway/) (único ponto aberto fora do host; [portas](#portas-do-gateway)) | https://localhost ou http://localhost | — |
| FACOFFEE web (pelo gateway) | https://localhost ou http://localhost | usuários de teste do [Keycloak](#keycloak) |
| Documentação da API (Swagger UI, pelo gateway) | https://localhost/docs ou http://localhost/docs | — |
| RabbitMQ (AMQP / painel) | `localhost:5672` / http://localhost:15672 | `facoffee` / `facoffee` |
| PostgreSQL (bancos `usuario`, `participacao`, `financeiro`, `notificacao`, `example`) | `localhost:5432` | sem senha; usuário com o nome do banco, ou `postgres` |
| Keycloak (console de administração) | http://localhost:8080 | `admin` / `admin` |
| SeaweedFS (S3) | http://localhost:8333 | `facoffee` / `facoffee-secret` |
| Mailpit (SMTP / caixa de entrada) | `localhost:1025` / http://localhost:8025 | — |

Além das portas do gateway, o compose publica 5432, 5672, 15672, 8080, 8333, 1025 e 8025, só em `127.0.0.1`. Elas são fixas e precisam estar livres.

## Portas do gateway

O gateway publica as portas 80 e 443 do host. Onde elas estão ocupadas ou não são permitidas (porta privilegiada, rede restrita), escolha outras com `GATEWAY_HTTP_PORT` e `GATEWAY_HTTPS_PORT`, no ambiente ou num `infra/.env` (não versionado):

```sh
GATEWAY_HTTP_PORT=8081 GATEWAY_HTTPS_PORT=8443 docker compose -f docker-compose.dev.yml up -d --wait --build
```

O web fica em https://localhost:8443 (ou http://localhost:8081). As mesmas variáveis vão para o Keycloak, que aceita o login nessas portas (redirects e origens do client `facoffee-web`), e para o Vite (`pnpm --filter @facoffee/web dev`), que lê `GATEWAY_HTTPS_PORT` do ambiente ou do `infra/.env`. O realm só é importado na criação do Keycloak: ao trocar as portas num ambiente que já existia, recrie-o com `docker compose -f docker-compose.dev.yml up -d --force-recreate keycloak`.

## Keycloak

O realm `facoffee` é importado de [`keycloak/facoffee-realm.json`](keycloak/facoffee-realm.json) quando o Keycloak sobe (realm já existente não é sobrescrito; para reimportar, `docker compose -f docker-compose.dev.yml up -d --force-recreate keycloak`). Os usuários de teste têm `id` fixo no arquivo: sem ele, recriar o Keycloak faria deles pessoas novas para os serviços.

- Emissor OIDC: `http://localhost:8080/realms/facoffee`
- Client do web: `facoffee-web` (público, Authorization Code + PKCE S256, redirect `http://localhost:5173/*`, `https://localhost/*` e `http://localhost/*`, além das [portas do gateway](#portas-do-gateway))
- Papel do realm: `gestor`, o único perfil ([ADR 0035](../docs/adr/0035-normalizacao-da-api-publica.md)); quem só participa da copa não precisa de papel
- Tela de login: tema `facoffee` em [`keycloak/themes/facoffee/`](keycloak/themes/facoffee/), segue o [Design System](../docs/design/DESIGN_SYSTEM.md) (estende o `keycloak.v2`; no `start-dev`, mudanças no CSS aparecem ao recarregar a página; [ADR 0014](../docs/adr/0014-tema-da-tela-de-login.md))

| Usuário de teste | Senha | Papel |
|---|---|---|
| `gestor` | `gestor` | `gestor` |
| `participante` | `participante` | — |

`docker compose -f docker-compose.dev.yml down -v` apaga tudo, inclusive os dados.

## Stack do teste ponta a ponta

[`docker-compose.test.yml`](docker-compose.test.yml) vai por cima do `docker-compose.dev.yml` e muda as portas (o gateway, o Keycloak e o Mailpit em portas aleatórias de `127.0.0.1`, sem publicar o restante, para rodar ao lado desta stack) e a hora dos lembretes, que saem a qualquer hora (`HORA_DOS_LEMBRETES`). O `pnpm test:e2e` a sobe e remove sozinho, com Testcontainers ([ADR 0023](../docs/adr/0023-teste-ponta-a-ponta-com-playwright.md)).
