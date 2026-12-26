# Financeiro

Contexto de negócio. Pagamentos, comprovantes enviados, crédito, pendências, complementos, gastos, reembolsos e caixinha.

- **Agregados:** Participante, Comprovante enviado, Caixinha, Complemento
- **Leituras:** Crédito e pendentes, Saldo da caixinha, Caixinha do ano, Gastos do ano anterior, Gastos do ano atual, Participantes ativos, Comprovantes enviados
- **Publica:** Pagamento recebido, Complemento solicitado, Reembolso feito, Comprovante enviado, Comprovante recusado
- **Consome:** Cota devida, Participante entrou, Participante saiu
- **Arquivos:** Comprovante, Nota

Banco, outbox, publicação e consumidor vêm do [template de serviço](../../templates/service/).

## API

Alcançada só pelo [gateway](../../gateway/), que valida o token e envia a identidade nos headers `X-User-*` ([ADR 0008](../../docs/adr/0008-dados-do-usuario-logado.md)). Especificação completa em [`gateway/openapi.yaml`](../../gateway/openapi.yaml).

### Comprovantes e notas

Guardados num bucket S3 ([ADR 0018](../../docs/adr/0018-armazenamento-de-comprovantes-e-notas.md)). Upload em `multipart/form-data`, campo `arquivo`: até 5 MB, só PDF, JPEG ou PNG (pelo conteúdo, não pelo tipo declarado).

| Rota pública | Resposta |
|---|---|
| `POST /api/financeiro/guardar-comprovante` | Com `participanteId`, o gestor guarda para qualquer participante, e o participante, só para si ([ADR 0030](../../docs/adr/0030-pagamento-iniciado-pelo-participante.md)): 201 com `{ id }`, ou 403 |
| `POST /api/financeiro/guardar-nota` | Qualquer usuário logado guarda; só um participante registra o gasto com ela: 201 com `{ id }` |
| `GET /api/financeiro/comprovante/<id>` | O arquivo, para o participante do comprovante e o gestor; outros recebem 404 (`comprovante-nao-encontrado`) |
| `GET /api/financeiro/nota/<id>` | O arquivo, para qualquer usuário logado que tenha o id, embora só o gestor liste os gastos com as notas; inexistente, 404 (`nota-nao-encontrada`) |

### Receber pagamento

| Rota pública | Resposta |
|---|---|
| `GET /api/financeiro/chave-pix` | `{ chave }`, a chave PIX da copa (`CHAVE_PIX`), para qualquer usuário logado: 200 |
| `POST /api/financeiro/receber-pagamento` | Com `{ participanteId, valorEmCentavos, forma, comprovanteId }`, o gestor recebe o pagamento e publica *Pagamento recebido*: 204 |

`participanteId` é quem tem as cotas quitadas, mesmo que outra pessoa tenha pago: um pagamento por participante. `forma` é `pix` ou `dinheiro`; `comprovanteId`, o `id` de `/guardar-comprovante`, vai só no PIX. Todo pagamento entra na caixinha (ver [Caixinha](#caixinha)).

| Recusa | Status |
|---|---|
| não é o gestor (`sem-permissao`) | 403 |
| PIX sem comprovante (`pix-sem-comprovante`) ou dinheiro com comprovante (`comprovante-so-no-pix`) | 400 |
| comprovante não guardado para esse participante (`comprovante-nao-encontrado`) | 404 |
| participante que Financeiro não conhece (`participante-nao-encontrado`) | 404 |
| comprovante já usado em outro pagamento (`comprovante-ja-usado`) | 409 |

### Comprovante enviado

O participante envia o próprio comprovante, que fica a confirmar até o gestor confirmar ou recusar ([ADR 0030](../../docs/adr/0030-pagamento-iniciado-pelo-participante.md)). Antes da confirmação, não conta em *Crédito e pendentes* nem no *Saldo da caixinha*. Fica na tabela `comprovantes_enviados`, com o `comprovante_id` único (um arquivo, um envio); o cancelado é apagado. Toda mudança só vale se o comprovante ainda está a confirmar, então confirmar e recusar ao mesmo tempo dá um 2xx e um 409. A confirmação informa o arquivo que o gestor conferiu e é recusada se o participante o trocou depois. Uma restrição `analise` garante o valor confirmado no confirmado e o motivo no recusado.

| Rota pública | Resposta |
|---|---|
| `POST /api/financeiro/enviar-comprovante` | Com `{ valorEmCentavos, comprovanteId }` (o `id` de `/guardar-comprovante`, guardado para si), o participante, inclusive quem saiu, envia o comprovante e publica *Comprovante enviado* ([ADR 0031](../../docs/adr/0031-avisos-do-comprovante-enviado.md)): 201 com `{ id }` |
| `POST /api/financeiro/comprovante-enviado/<id>/editar` | Com `{ valorEmCentavos, comprovanteId }` (o mesmo ou outro arquivo guardado para si), o participante do comprovante o edita: 204 |
| `POST /api/financeiro/comprovante-enviado/<id>/cancelar` | O participante do comprovante cancela o envio: 204 |
| `POST /api/financeiro/comprovante-enviado/<id>/confirmar` | Com `{ valorEmCentavos, comprovanteId }` (o valor confirmado, que pode corrigir o informado, e o arquivo conferido), o gestor confirma e publica *Pagamento recebido*: 204 |
| `POST /api/financeiro/comprovante-enviado/<id>/recusar` | Com `{ motivo }` (até 500 caracteres), o gestor recusa e publica *Comprovante recusado*: 204 |
| `GET /api/financeiro/comprovante-enviado` | `[{ id, participanteId, comprovanteId, valorEmCentavos, enviadoEm, situacao }]`, os a confirmar, do mais antigo ao mais recente, só para o gestor: 200, ou 403 |
| `GET /api/financeiro/comprovante-enviado/eu` | Os do participante logado, com os mesmos campos, mais `valorConfirmadoEmCentavos` no confirmado e `motivo` no recusado, do mais recente ao mais antigo: 200 |

| Recusa | Status |
|---|---|
| sem valor inteiro positivo, sem `comprovanteId` ou recusa sem `motivo` (`pedido-invalido`); motivo em branco (`recusa-sem-motivo`) | 400 |
| confirmar ou recusar sem ser o gestor (`sem-permissao`) | 403 |
| arquivo não guardado para quem envia (`comprovante-nao-encontrado`) | 404 |
| quem envia nunca participou (`nunca-participou`) | 409 |
| comprovante que não existe ou, ao editar e cancelar, de outro participante (`comprovante-enviado-nao-encontrado`) | 404 |
| comprovante já confirmado ou recusado (`comprovante-ja-analisado`) | 409 |
| ao confirmar, arquivo trocado pelo participante depois que o gestor o conferiu (`comprovante-alterado`) | 409 |
| arquivo já enviado em outro comprovante ou já usado em outro pagamento (`comprovante-ja-usado`) | 409 |

### Registrar gasto

| Rota pública | Resposta |
|---|---|
| `POST /api/financeiro/registrar-gasto` | Com `{ valorEmCentavos, origem, tipo, notaId }`, qualquer participante registra o gasto: 201 com `{ id }`, o id que `/gasto/<id>/reembolsar` recebe |

`valorEmCentavos` é o valor total; `origem`, `caixinha` ou `proprio-bolso`; `tipo`, `cafe`, `outros-itens`, `conserto-e-manutencao` ou `reposicao` (sem ele, 400); `notaId`, o `id` de `/guardar-nota`, guardada por quem registra. Quem registra é quem pagou, e é quem recebe o reembolso no gasto do próprio bolso. *Gasto feito* é interno: fica só na tabela `gastos`, sem publicar nada. O gasto do próprio bolso não sai da caixinha; só o reembolso sai (`saidaDaCaixinha` em `src/domain/gasto.ts`).

| Recusa | Status |
|---|---|
| nota não guardada por quem registra (`nota-nao-encontrada`) | 404 |
| quem registra nunca participou (`nunca-participou`) | 409 |
| nota já usada em outro gasto (`nota-ja-usada`) | 409 |

### Reembolsar

| Rota pública | Resposta |
|---|---|
| `POST /api/financeiro/gasto/<id>/reembolsar` | Sem corpo, o gestor devolve o valor total do gasto pago do próprio bolso a quem o registrou e publica *Reembolso feito*: 204 |

Fica na tabela `reembolsos`, onde o `gasto_id` único impede reembolsar o mesmo gasto duas vezes, mesmo com pedidos simultâneos. É aqui que o dinheiro do gasto do próprio bolso sai da caixinha.

| Recusa | Status |
|---|---|
| não é o gestor (`sem-permissao`) | 403 |
| gasto que não existe (`gasto-nao-encontrado`) | 404 |
| gasto pago pela caixinha (`gasto-pago-pela-caixinha`) | 409 |
| gasto já reembolsado (`gasto-ja-reembolsado`) | 409 |

### Gastos

| Rota pública | Resposta |
|---|---|
| `GET /api/financeiro/gasto` | `[{ id, participanteId, valorEmCentavos, origem, tipo, notaId, registradoEm, reembolsado }]`, do mais recente ao mais antigo, só para o gestor: 200, ou 403 |

É de onde o gestor escolhe o gasto a reembolsar; `reembolsado` é sempre `false` no gasto pago pela caixinha.

### Solicitar complemento

| Rota pública | Resposta |
|---|---|
| `POST /api/financeiro/solicitar-complemento` | Com `{ valorEmCentavos }` (o valor total, que o gestor calcula), o gestor solicita o complemento e publica *Complemento solicitado*: 204 |

O valor é dividido em partes iguais entre os participantes ativos no momento, inclusive os pendentes e sem olhar o tipo de cota; os centavos que sobram vão um para cada, na ordem do id, e a soma das partes é sempre o valor total. Fica nas tabelas `complementos` e `partes`; cada parte é devida como uma cota, então quem entra depois não deve e quem sai depois continua devendo.

| Recusa | Status |
|---|---|
| não é o gestor (`sem-permissao`) | 403 |
| nenhum participante ativo (`ninguem-participando`) | 409 |
| valor menor que o número de participantes ativos (`parte-menor-que-um-centavo`) | 409 |

### Caixinha

| Rota pública | Resposta |
|---|---|
| `GET /api/financeiro/caixinha` | `{ saldoEmCentavos, gastosDoAnoAnteriorEmCentavos, gastosDoAnoAnteriorPorTipoEmCentavos: { cafe, outros-itens, conserto-e-manutencao, reposicao }, gastosDoAnoAtualEmCentavos, gastosDoAnoAtualPorTipoEmCentavos: { … } }`, para qualquer usuário logado: 200 |
| `GET /api/financeiro/caixinha/<ano>` | `{ ano, saldoNoInicioEmCentavos, recebidoEmCentavos, gastosPorTipoEmCentavos: { cafe, outros-itens, conserto-e-manutencao, reposicao }, saldoNoFimEmCentavos }`, a leitura *Caixinha do ano*, para qualquer usuário logado: 200, ou 400 se o ano não está em `AAAA` |

- *Saldo da caixinha*: pagamentos recebidos − gastos pagos pela caixinha − reembolsos. O gasto do próprio bolso só sai no reembolso. Fica negativo quando os gastos passam do que entrou.
- *Gastos do ano anterior*: soma de todos os gastos, de qualquer origem, feitos no ano anterior pelo horário de Brasília ([ADR 0039](../../docs/adr/0039-horario-de-brasilia-e-fuso-do-navegador.md)), no total e por tipo de gasto. Só totais: não mostra a situação de ninguém.
- *Gastos do ano atual*: a mesma soma, do ano atual até agora; embasa o valor da cota do ano seguinte.
- *Caixinha do ano*: o que saiu por tipo são os gastos pagos pela caixinha e os reembolsos feitos no ano, cada um pelo tipo do seu gasto; assim saldo no fim = saldo no início + recebido − gastos, e no ano atual é o saldo da caixinha. O ano vira pelo horário de Brasília. Só totais: não mostra a situação de ninguém.

### Crédito e pendentes

Pagamentos recebidos − cotas devidas − partes de complementos: positivo é crédito, negativo é pendente, sem multa nem juros. Como tudo entra na mesma soma, o crédito abate as próximas cotas e complementos sozinho, e crédito e pendência continuam valendo depois da saída e no retorno.

| Rota pública | Resposta |
|---|---|
| `GET /api/financeiro/participante` | `[{ id, participando, creditoEmCentavos, pendenciaEmCentavos }]`, só para o gestor: 200, ou 403 |
| `GET /api/financeiro/participante/eu` | `{ id, participando, creditoEmCentavos, pendenciaEmCentavos, cotas: [{ mes, tipoDeCota, valorEmCentavos }], complementos: [{ id, solicitadoEm, parteEmCentavos }] }` do participante logado, cotas e partes da mais recente à mais antiga: 200, ou 404 se Financeiro não o conhece |

Notificação chama uma rota interna, sem identidade e fora do gateway, para lembrar os pendentes. Com `X-User-Id`, que o gateway sempre envia, ela responde 404.

| Rota interna | Resposta |
|---|---|
| `GET /pendente` | `[{ id, pendenciaEmCentavos, cota: { mes, tipoDeCota, valorEmCentavos } \| null }]`, só os participantes ativos pendentes, com a cota mais recente ([ADR 0027](../../docs/adr/0027-lembrete-aos-pendentes.md)) |

## Eventos consumidos

Fila `finance.events`. Cada evento é tratado uma vez só (o id vai para `processed_events`), e os tratadores também são idempotentes: um evento repetido com outro id não duplica cota nem participante.

| Evento | Efeito |
|---|---|
| *Participante entrou* (`participation.participant-joined.v1`) | O participante fica ativo; as cotas de antes continuam valendo. |
| *Participante saiu* (`participation.participant-left.v1`) | O participante deixa de ser ativo; as cotas continuam valendo. |
| *Cota devida* (`participation.contribution-due.v1`) | A cota do mês é registrada uma vez só, com o valor e o tipo de cota do evento; uma cota repetida para o mesmo mês é ignorada. |

Payload inválido é tentado de novo e vai para a fila de mensagens mortas, como no template.

A tabela `participantes` guarda quem Participação já informou e se está ativo; `cotas`, as cotas devidas por participante e mês. A leitura *Participantes ativos* (quem entrou e ainda não saiu, para dividir o complemento) é `ativos()` do repositório de participantes.

## Configuração

| Variável | Exemplo |
|---|---|
| `SERVICE` | `finance` (nome do contexto nos contratos) |
| `PORT` | `3000` (padrão) |
| `DATABASE_URL` | `postgres://financeiro@localhost:5432/financeiro` |
| `RABBITMQ_URL` | `amqp://facoffee:facoffee@localhost:5672` |
| `S3_ENDPOINT` | `http://localhost:8333` |
| `S3_ACCESS_KEY` / `S3_SECRET_KEY` | `facoffee` / `facoffee-secret` |
| `S3_BUCKET` | `financeiro` (criado no startup se não existir) |
| `CHAVE_PIX` | `pix@facoffee.local` (a chave que recebe os pagamentos; qualquer pessoa logada a vê, então prefira uma chave aleatória a CPF, telefone ou e-mail) |

## Comandos

```sh
pnpm --filter @facoffee/financeiro test               # unidade
pnpm --filter @facoffee/financeiro test:integration   # precisa de postgres, rabbitmq e seaweedfs do compose
pnpm --filter @facoffee/financeiro db:generate        # gera migration após mudar src/infra/db/schema.ts
cd infra && docker compose -f docker-compose.dev.yml up -d --wait --build financeiro
```
