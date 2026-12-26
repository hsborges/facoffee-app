# Glossário da Linguagem Ubíqua: FACOFFEE

| | |
|---|---|
| **Escopo** | Divisão de custos da copa da Faculdade de Computação (FACOM) |
| **Sistema** | FACOFFEE |
| **Disciplina** | Técnicas Avançadas de Desenvolvimento de Software |
| **Versão** | 2.11 |
| **Data** | 2026-12-26 |
| **Status** | Aprovado |

## Propósito

Este glossário define a linguagem ubíqua usada na divisão de custos da copa da FACOM, o domínio do sistema **FACOFFEE**. Os termos daqui devem ser usados, com o mesmo sentido, nas conversas com o especialista, nos modelos de domínio e no código.

## Fontes e método

- O glossário nasceu de uma dinâmica com proto-personas, que são fictícias: o gestor da copa, *Andrew* ([Visão de produto](../produto/VISAO.md#pessoas)), foi entrevistado como especialista do domínio.
- Entraram os termos recorrentes na dinâmica. As definições foram conferidas com os fatos do domínio.
- Os termos [Crédito](#crédito) e [Complemento](#complemento) foram definidos para responder às questões levantadas durante a consolidação.

## Convenções

- Os termos aparecem em ordem alfabética.
- **Definição**: o significado do termo dentro do escopo deste glossário.
- **O gestor também diz**: palavras que o especialista usa com o mesmo sentido. Valem na conversa, mas nos modelos e no código usa-se só o termo do glossário.
- **Relacionados**: outros termos do glossário ligados a este.

## Visão por área

A coluna **Contexto** indica a parte do domínio em que o termo é tratado.

| Área | Termos | Contexto |
|---|---|---|
| Participação | [Participante](#participante), [Gestor](#gestor) | Participação |
| Cotas | [Cota](#cota), [Tipo de cota](#tipo-de-cota), [Valor da cota](#valor-da-cota) | Participação |
| Pagamento | [Pagamento](#pagamento), [Chave PIX](#chave-pix), [Comprovante](#comprovante), [Crédito](#crédito), [Pendente](#pendente) | Financeiro |
| Gastos | [Gasto](#gasto), [Tipo de gasto](#tipo-de-gasto), [Compra](#compra), [Nota](#nota), [Reembolso](#reembolso) | Financeiro |
| Caixinha | [Caixinha](#caixinha), [Saldo da caixinha](#saldo-da-caixinha), [Complemento](#complemento) | Financeiro |
| Uso da copa | [Copa](#copa), [Consumo](#consumo) | Fora do sistema: o uso da copa não é registrado. |
| Telas | [Visão](#visão) | Fora dos contextos: só existe no FACOFFEE web. |

Dois termos aparecem em mais de um contexto:

- **[Participante](#participante)**: em Participação, importa se a pessoa participa e com qual tipo de cota; em Financeiro, importa o que ela deve, o que foi quitado e o que tem de crédito.
- **[Cota](#cota)**: nasce em Participação, todo mês, e é cobrada em Financeiro.

## Termos

### Caixinha

**Definição:** O dinheiro da divisão dos custos. Tudo o que os participantes pagam entra na caixinha, e todo gasto sai dela.

**O gestor também diz:** "reserva", "fundo".

**Relacionados:** [Saldo da caixinha](#saldo-da-caixinha), [Pagamento](#pagamento), [Gasto](#gasto), [Complemento](#complemento).

### Chave PIX

**Definição:** A chave que recebe os pagamentos por PIX da copa, a mesma para todos os participantes.

**Relacionados:** [Pagamento](#pagamento), [Comprovante](#comprovante).

### Complemento

**Definição:** O valor extra que o gestor pede aos participantes quando o saldo da caixinha não é suficiente para os gastos.

**Relacionados:** [Saldo da caixinha](#saldo-da-caixinha), [Caixinha](#caixinha), [Gestor](#gestor), [Pagamento](#pagamento), [Crédito](#crédito), [Pendente](#pendente).

### Compra

**Definição:** A aquisição de itens para abastecer a copa, feita conforme eles vão acabando.

**O gestor também diz:** "reposição".

**Relacionados:** [Gasto](#gasto), [Nota](#nota), [Reembolso](#reembolso).

### Comprovante

**Definição:** A prova de um pagamento por PIX, que o participante envia ao gestor ou que o gestor guarda ao receber o pagamento. O enviado pelo participante fica **a confirmar** até o gestor confirmar ou recusar.

**Relacionados:** [Pagamento](#pagamento), [Chave PIX](#chave-pix), [Nota](#nota).

### Consumo

**Definição:** O uso que os participantes fazem dos itens da copa (café, açúcar, leite, filtros, copos, bolachas e chás), dentro do que o tipo de cota permite.

**O gestor também diz:** "consumo regular", "itens da copa", "suprimentos".

**Relacionados:** [Participante](#participante), [Tipo de cota](#tipo-de-cota), [Copa](#copa).

### Copa

**Definição:** O espaço da faculdade onde ficam a máquina de café e os itens de consumo e onde o pessoal se encontra.

**Relacionados:** [Participante](#participante), [Consumo](#consumo).

### Cota

**Definição:** O valor que o participante deve por mês para participar da divisão dos custos, de acordo com o seu tipo de cota.

**O gestor também diz:** "a cota de março". Também chama de "cota" o tipo escolhido; neste glossário, **Cota** é sempre o valor do mês e **[Tipo de cota](#tipo-de-cota)** é a modalidade.

**Relacionados:** [Tipo de cota](#tipo-de-cota), [Valor da cota](#valor-da-cota), [Pagamento](#pagamento), [Crédito](#crédito), [Pendente](#pendente).

### Crédito

**Definição:** O valor pago a mais por um participante, que fica guardado para abater as próximas cotas ou complementos dele.

**Relacionados:** [Pagamento](#pagamento), [Cota](#cota), [Complemento](#complemento), [Caixinha](#caixinha), [Participante](#participante).

### Gasto

**Definição:** O dinheiro usado para manter a copa: compras de itens, conserto e manutenção da máquina de café e reposição de itens quebrados.

**O gestor também diz:** "despesa", "o que saiu".

**Relacionados:** [Tipo de gasto](#tipo-de-gasto), [Compra](#compra), [Nota](#nota), [Reembolso](#reembolso), [Caixinha](#caixinha), [Valor da cota](#valor-da-cota).

### Gestor

**Definição:** Quem organiza a divisão dos custos: avisa e cobra o pessoal, recebe os pagamentos, faz a maior parte das compras para manter a copa abastecida, cuida da caixinha e, quando falta dinheiro, calcula e pede o complemento. Também pode ser participante, com tipo de cota e cotas como os demais.

**O gestor também diz:** "responsável".

**Relacionados:** [Participante](#participante), [Pagamento](#pagamento), [Compra](#compra), [Caixinha](#caixinha), [Complemento](#complemento), [Valor da cota](#valor-da-cota).

### Nota

**Definição:** A nota fiscal ou o recibo de um gasto, guardado para saber quanto foi gasto e para fazer o reembolso.

**O gestor também diz:** "notinha", "recibo", "cupom".

**Relacionados:** [Gasto](#gasto), [Compra](#compra), [Reembolso](#reembolso), [Comprovante](#comprovante).

### Pagamento

**Definição:** O dinheiro que o gestor recebe, por PIX ou em mãos, para quitar as cotas ou um complemento de um participante.

**O gestor também diz:** "acertar", "quitar", "acerto", "repasse".

**Relacionados:** [Cota](#cota), [Crédito](#crédito), [Complemento](#complemento), [Comprovante](#comprovante), [Chave PIX](#chave-pix), [Pendente](#pendente), [Caixinha](#caixinha).

### Participante

**Definição:** Professor ou técnico administrativo da Faculdade de Computação (FACOM) que, por vontade própria, participa da divisão dos custos com um tipo de cota. **Participante ativo** é quem entrou e não saiu.

**O gestor também diz:** "o pessoal", "os colegas", "quem está na copa".

**Relacionados:** [Tipo de cota](#tipo-de-cota), [Cota](#cota), [Consumo](#consumo), [Copa](#copa), [Pendente](#pendente), [Crédito](#crédito), [Gestor](#gestor).

### Pendente

**Definição:** O participante que tem a cota de algum mês, até o atual, ou um complemento que não foi pago nem abatido do crédito. O valor que ele deve é a **pendência**; quem não tem pendência está **em dia**.

**O gestor também diz:** "devendo", "em atraso".

**Relacionados:** [Cota](#cota), [Complemento](#complemento), [Pagamento](#pagamento), [Crédito](#crédito), [Participante](#participante).

### Reembolso

**Definição:** A devolução do que o gestor ou outro participante pagou do próprio bolso num gasto da copa: compra, conserto, manutenção ou reposição.

**Relacionados:** [Gasto](#gasto), [Compra](#compra), [Nota](#nota), [Caixinha](#caixinha), [Gestor](#gestor).

### Saldo da caixinha

**Definição:** Quanto dinheiro ainda está disponível na caixinha para as compras ou manutenções necessárias: tudo o que entrou menos tudo o que saiu.

**O gestor também diz:** "o que sobrou".

**Relacionados:** [Caixinha](#caixinha), [Gasto](#gasto), [Complemento](#complemento).

### Tipo de cota

**Definição:** A modalidade que o participante escolhe e que define quais itens da copa ele pode consumir.

| Tipo | Valor mensal (exemplo) | Dá direito a |
|---|---|---|
| **Só café** | R$ 25,00 | Café |
| **Completa** | R$ 30,00 | Café, bolachas, chás e os demais itens da copa |

**O gestor também diz:** "cota" ("ela está na cota completa").

**Relacionados:** [Cota](#cota), [Valor da cota](#valor-da-cota), [Consumo](#consumo).

### Tipo de gasto

**Definição:** Com o que foi o gasto, para mostrar a todos quanto saiu da caixinha com cada coisa.

| Tipo | O que inclui |
|---|---|
| **Café** | O café. |
| **Outros itens da copa** | Açúcar, leite, filtros, copos, bolachas, chás e os demais itens de consumo. |
| **Conserto e manutenção** | Conserto e manutenção da máquina de café. |
| **Reposição** | Reposição de itens quebrados. Não é a reposição dos itens que acabam, que é uma [compra](#compra) de café ou de outros itens da copa. |

**O gestor também diz:** "tipo de coisa".

**Relacionados:** [Gasto](#gasto), [Compra](#compra), [Consumo](#consumo), [Tipo de cota](#tipo-de-cota).

### Valor da cota

**Definição:** O valor de cada tipo de cota, definido pelo gestor antes de o ano começar, com base nos gastos do ano anterior. No primeiro ano de uso, o gestor define a qualquer momento.

**Relacionados:** [Tipo de cota](#tipo-de-cota), [Cota](#cota), [Gasto](#gasto), [Gestor](#gestor).

### Visão

**Definição:** As páginas do FACOFFEE web para um papel: a visão do participante ou a do gestor.

**Relacionados:** [Gestor](#gestor), [Participante](#participante).

## Nomes nos contratos de eventos

Os contratos dos eventos trocados entre os contextos ([`contracts/events/`](../../contracts/events/)) usam nomes em inglês ([ADR 0006](../adr/0006-contratos-dos-eventos-em-ingles.md)). O nome em português continua valendo nas conversas, nos modelos e no código de cada contexto.

Estas tabelas são a única fonte das traduções: cada termo tem um só nome nos contratos, e os testes de `contracts/` recusam tipo de evento, campo ou valor com palavra que não esteja aqui. Para usar um termo novo num contrato, registre-o aqui primeiro.

### Termos

| Termo | Nos contratos | Observação |
|---|---|---|
| Usuário (contexto) | `user` | |
| Participação (contexto) | `participation` | |
| Financeiro (contexto) | `finance` | |
| Notificação (contexto) | `notification` | |
| Identificador | `id` | |
| [Usuário](#termos-a-evitar) (conta de acesso) | `user` | |
| [Participante](#participante) | `participant` | |
| [Cota](#cota) | `contribution` | Não `quota`: em inglês, *quota* é limite ou cota de alocação (falso cognato). Nem `fee`, `dues` ou `subscription`, que equivalem a mensalidade e assinatura, termos a evitar. |
| [Tipo de cota](#tipo-de-cota) | `contributionType` | |
| Só café, Completa | `coffee-only`, `full` | |
| [Valor da cota](#valor-da-cota) | `contribution-amount` | |
| Valor (em centavos) | `amountInCents` | Não `value` nem `price`. |
| Valor total (em centavos) | `totalAmountInCents` | |
| Mês, ano | `month`, `year` | |
| [Pagamento](#pagamento) | `payment` | |
| Forma do pagamento | `method` | |
| PIX, dinheiro | `pix`, `cash` | "Dinheiro" é o pagamento em mãos, não *money*. |
| [Comprovante](#comprovante) | `receipt` | Inclusive o comprovante enviado pelo participante. Não `proof`. |
| Motivo (da recusa) | `reason` | |
| [Complemento](#complemento) | `top-up` | O valor extra que repõe a caixinha. Não `complement` (falso cognato) nem `supplement`. |
| Parte (do complemento) | `share` | |
| [Reembolso](#reembolso) | `reimbursement` | Devolve a quem pagou um gasto do próprio bolso. Não `refund`, que é a devolução do valor de uma compra. |
| [Gasto](#gasto) | `expense` | |
| [Tipo de gasto](#tipo-de-gasto) | `expenseType` | |
| Café, outros itens da copa, conserto e manutenção, reposição | `coffee`, `other-supplies`, `repair-and-maintenance`, `replacement` | |

### Eventos

O tipo do evento nos contratos é `<contexto>.<evento>`, com o contexto de origem da tabela de termos.

| Evento | Nos contratos |
|---|---|
| Usuário desativado | `user-deactivated` |
| Participante entrou | `participant-joined` |
| Participante saiu | `participant-left` |
| Cota devida | `contribution-due` |
| Valor da cota definido | `contribution-amount-set` |
| Pagamento recebido | `payment-received` |
| Complemento solicitado | `top-up-requested` |
| Reembolso feito | `reimbursement-made` |
| Comprovante enviado | `receipt-sent` |
| Comprovante recusado | `receipt-rejected` |

## Termos a evitar

| Termo evitado | Use | Motivo |
|---|---|---|
| Mensalidade, assinatura | [Cota](#cota) | O gestor diz que não existe mensalidade formal. |
| Taxa de pagamento, taxa reduzida | — | Não existem no domínio. |
| Lucro, reinvestimento | — | A divisão dos custos não tem lucro. |
| Estoque | [Consumo](#consumo), [Compra](#compra) | Não há controle de estoque. |
| Cliente, contribuinte, membro, funcionário | [Participante](#participante) | Não é como o gestor fala. |
| Usuário (para falar de quem participa) | [Participante](#participante) | No FACOFFEE, "usuário" é a conta de acesso, tratada no contexto Usuário. Ter acesso não faz de alguém um participante. |
| Administrador (para falar do gestor) | [Gestor](#gestor) | "Gestor" é o papel no domínio; perfis de acesso são termos da solução. |
| Cadastro, inscrição | — | Não há inscrição formal; a pessoa só avisa o gestor e escolhe o tipo de cota. |
| Cota simples, cota parcial | Só café ([Tipo de cota](#tipo-de-cota)) | O nome usado é "só café". |
| Rateio extra, cobrança extra | [Complemento](#complemento) | O nome usado é "complemento". |
| Saldo das cotas | [Saldo da caixinha](#saldo-da-caixinha) | Todo o dinheiro fica na caixinha; não existe outro saldo. |
| Comprovante (de gasto) | [Nota](#nota) | "Comprovante" vale só para pagamentos. |
| Pagamento realizado | Pagamento recebido | Quem registra o pagamento é o gestor, ao receber o dinheiro ou confirmar o comprovante. |
| Aprovar, validar, rejeitar (comprovante) | Confirmar, recusar ([Comprovante](#comprovante)) | São os termos das regras validadas com o gestor. |
| Notificação de cobrança, registro de pagamento, lançar pagamento, painel, relatório, status | — | São termos da solução, não do domínio. Pertencem ao modelo do sistema. |

## Questões em aberto

Nenhuma.

## Histórico de revisões

| Versão | Data | Alterações |
|---|---|---|
| 1.0 | 2026-10-09 | Primeira versão, consolidada a partir de uma dinâmica com proto-personas. |
| 1.1 | 2026-10-09 | [Reembolso](#reembolso) e [Nota](#nota) passam a valer para qualquer [gasto](#gasto), não só para compras, alinhando o glossário aos modelos de domínio. |
| 2.0 | 2026-10-24 | Revisão a partir da arquitetura do FACOFFEE. A [Visão por área](#visão-por-área) indica o contexto de cada termo. [Participante](#participante) também sai quando o acesso é desativado. [Complemento](#complemento) é dividido entre os participantes do momento da solicitação. [Gestor](#gestor) passa a ser descrito como papel de um participante, com as ações que só ele faz. [Cota](#cota) ganha regras sobre o valor do mês. "Usuário", "administrador" e "pagamento realizado" entram nos termos a evitar. Abertas as questões 1 e 2. |
| 2.1 | 2026-10-24 | Decisões: o [crédito](#crédito) é abatido automaticamente; o [complemento](#complemento) é dividido entre todos os participantes ativos; o acesso é desativado pelo [gestor](#gestor) ou a pedido do [participante](#participante), e isso encerra a participação. Questões 1 e 2 fechadas. |
| 2.2 | 2026-10-25 | Nova seção [Nomes nos contratos de eventos](#nomes-nos-contratos-de-eventos), com o nome em inglês de cada termo e evento usado nos contratos de eventos. |
| 2.3 | 2026-10-25 | [Cota](#cota): quem entra durante o mês também deve a cota daquele mês. [Valor da cota](#valor-da-cota): sem definição do gestor até o início do ano, repete-se o valor do ano anterior. |
| 2.4 | 2026-10-25 | Abertas as questões 1 (tipo do gasto, #73) e 2 (pagamento feito por outra pessoa, #74), levantadas na [Visão de produto](../produto/VISAO.md). |
| 2.5 | 2026-10-26 | Novo termo [Tipo de gasto](#tipo-de-gasto) (café, outros itens da copa, conserto e manutenção, reposição), validado com o gestor, com o nome nos contratos. Todo [gasto](#gasto) tem um tipo. Questão 1 fechada (#73). |
| 2.6 | 2026-10-26 | Validado com o gestor: o [pagamento](#pagamento) e o [comprovante](#comprovante) pertencem ao participante cujas cotas são quitadas, mesmo quando outra pessoa paga; quem pagou não é guardado; cada pagamento quita as cotas de um participante só. Questão 2 fechada (#74). |
| 2.7 | 2026-10-26 | [Pendente](#pendente): o FACOFFEE lembra o participante ativo pendente uma vez por mês, e o gestor só acompanha (#72). |
| 2.8 | 2026-10-26 | Validado com o gestor: o participante envia o próprio [comprovante](#comprovante), que fica a confirmar até o gestor confirmar, com o valor corrigido se preciso, ou recusar, com o motivo; enquanto a confirmar, o participante edita ou cancela o envio. [Pagamento](#pagamento) e [Gestor](#gestor) ganham a confirmação do comprovante. "Aprovar" e "rejeitar" comprovante entram nos termos a evitar (#87). |
| 2.9 | 2026-10-26 | [Comprovante](#comprovante): o FACOFFEE avisa o gestor de cada comprovante enviado e o participante da confirmação ou da recusa. Novos nomes nos contratos: comprovante (`receipt`), motivo (`reason`) e os eventos *Comprovante enviado* e *Comprovante recusado* (#88). |
| 2.10 | 2026-10-26 | As seções **Regras** passam a apontar para as regras de negócio por ID, sem repetir o texto (#96). |
| 2.11 | 2026-12-26 | Revisão de coerência. Novos termos [Chave PIX](#chave-pix) e [Visão](#visão). Definidos *participante ativo*, *a confirmar*, *pendência* e *em dia*. [Gestor](#gestor) deixa de ser papel de um participante: também pode ser participante. O [valor da cota](#valor-da-cota) é definido antes de o ano começar. Saem as seções **Regras**: é a regra que aponta para o termo. O glossário deixa de citar a arquitetura e os modelos, que partem dele. |
