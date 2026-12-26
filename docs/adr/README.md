# ADRs

Registros de decisões de arquitetura. Um arquivo por decisão: `NNNN-titulo.md`.

| ADR | Título | Status |
|---|---|---|
| [0001](0001-arquitetura-servicos.md) | Arquitetura baseada em serviços | Aceito; chamadas síncronas ampliadas por 0020 e 0027; eventos ampliados por 0031 |
| [0002](0002-stack.md) | Stack TypeScript/Node.js | Aceito; configuração do gateway substituída por 0007 |
| [0003](0003-ambiente-local-docker-compose.md) | Ambiente local com docker compose | Aceito; papéis do realm substituídos por 0035; credenciais em `.env` e nome do arquivo do compose substituídos por 0038 |
| [0004](0004-contratos-dos-eventos-de-dominio.md) | Contratos dos eventos de domínio | Substituído por 0006 |
| [0005](0005-template-de-servico.md) | Template de serviço | Aceito; nome da fila de mensagens mortas substituído por 0006; Dockerfile e ambiente local substituídos por 0026 |
| [0006](0006-contratos-dos-eventos-em-ingles.md) | Contratos dos eventos em inglês | Aceito |
| [0007](0007-api-gateway.md) | API Gateway | Aceito; entradas do gateway ampliadas por 0022 |
| [0008](0008-dados-do-usuario-logado.md) | Dados do usuário logado | Aceito; perfis substituídos por 0035 |
| [0009](0009-openapi-da-api-publica.md) | OpenAPI da API pública | Aceito; esquemas de segurança e login no Swagger UI substituídos por 0035 |
| [0010](0010-tsdoc-obrigatorio-nos-exports.md) | TSDoc obrigatório nos exports | Aceito |
| [0011](0011-acesso-desativado.md) | Acesso desativado | Aceito; nome da rota substituído por 0016 |
| [0012](0012-registro-do-usuario-no-primeiro-acesso.md) | Registro do usuário no primeiro acesso | Aceito |
| [0013](0013-reativacao-do-acesso.md) | Reativação do acesso | Aceito; nome da rota substituído por 0016 |
| [0014](0014-tema-da-tela-de-login.md) | Tema da tela de login | Aceito |
| [0015](0015-fuso-horario-do-dominio.md) | Fuso horário do domínio | Substituído por 0039 |
| [0016](0016-nomenclatura-das-rotas-http.md) | Nomenclatura das rotas HTTP | Aceito |
| [0017](0017-gatilhos-de-tempo-do-agendador.md) | Gatilhos de tempo do agendador | Aceito; chamadas do agendador ampliadas por 0027 |
| [0018](0018-armazenamento-de-comprovantes-e-notas.md) | Armazenamento de comprovantes e notas | Aceito; quem guarda o comprovante substituído por 0030 |
| [0019](0019-base-do-front-end.md) | Base do front-end | Aceito; entrada de quem não está logado substituída por 0025; navegação substituída por 0029 |
| [0020](0020-envio-de-e-mails-da-notificacao.md) | Envio de e-mails da Notificação | Aceito |
| [0021](0021-front-end-servido-pelo-gateway.md) | Front-end servido pelo gateway | Aceito |
| [0022](0022-http-no-ambiente-local.md) | HTTP no ambiente local | Aceito |
| [0023](0023-teste-ponta-a-ponta-com-playwright.md) | Teste ponta a ponta com Playwright e Testcontainers | Aceito; o que o teste faz fora do web ampliado por 0033; escolha dos elementos substituída por 0033 |
| [0024](0024-ci-no-github-actions.md) | CI no GitHub Actions | Aceito |
| [0025](0025-pagina-inicial-antes-do-login.md) | Página inicial antes do login | Aceito |
| [0026](0026-dockerfile-por-servico.md) | Dockerfile por serviço | Aceito |
| [0027](0027-lembrete-aos-pendentes.md) | Lembrete aos pendentes | Aceito; `pendenteEmCentavos` substituído por 0035 |
| [0028](0028-mobile-first.md) | Mobile first | Aceito |
| [0029](0029-visoes-do-gestor-e-do-participante.md) | Visões do gestor e do participante | Aceito; posição dos menus substituída por 0034; páginas da visão do gestor e endereço substituídos por 0037 |
| [0030](0030-pagamento-iniciado-pelo-participante.md) | Pagamento iniciado pelo participante | Aceito; envio e recusa sem evento substituídos por 0031 |
| [0031](0031-avisos-do-comprovante-enviado.md) | Avisos do comprovante enviado | Aceito; perfis substituídos por 0035 |
| [0032](0032-requisitos-rastreaveis-em-bdd.md) | Requisitos rastreáveis em BDD | Aceito; ligação do glossário e dos modelos com as regras substituída por 0040 |
| [0033](0033-e2e-como-teste-de-aceitacao-da-funcionalidade.md) | E2E como teste de aceitação da funcionalidade | Aceito |
| [0034](0034-menu-inferior-no-celular-e-lateral-no-computador.md) | Menu inferior no celular e lateral no computador | Aceito; subpágina de uma visão só substituída por 0037 |
| [0035](0035-normalizacao-da-api-publica.md) | Normalização da API pública | Aceito; rota da caixinha do mês substituída por 0036 |
| [0036](0036-caixinha-do-ano.md) | Caixinha do ano | Aceito |
| [0037](0037-caixinha-tambem-na-visao-do-gestor.md) | Caixinha também na visão do gestor | Aceito |
| [0038](0038-compose-so-de-desenvolvimento.md) | Compose só de desenvolvimento | Aceito |
| [0039](0039-horario-de-brasilia-e-fuso-do-navegador.md) | Horário de Brasília no domínio e fuso do navegador nas telas | Aceito |
| [0040](0040-precedencia-entre-os-documentos.md) | Precedência entre os documentos | Aceito |
