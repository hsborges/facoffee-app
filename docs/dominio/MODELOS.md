# Modelos de Domínio: FACOFFEE

| | |
|---|---|
| **Escopo** | Divisão de custos da copa da Faculdade de Computação (FACOM) |
| **Sistema** | FACOFFEE |
| **Disciplina** | Técnicas Avançadas de Desenvolvimento de Software |
| **Versão** | 2.17 |
| **Data** | 2026-12-26 |
| **Status** | Aprovado |
| **Base** | [Glossário da Linguagem Ubíqua](GLOSSARIO.md) (versão 2.11) e arquitetura do FACOFFEE ([arquitetura/visao-geral-v2.png](../arquitetura/visao-geral-v2.png)) |

## Propósito

Este documento representa o domínio descrito no glossário de três formas:

1. **[Mapa conceitual](#1-mapa-conceitual)**: mostra os conceitos do domínio e como eles se relacionam.
2. **[Event Storming](#2-event-storming)**: mostra o que acontece no domínio, quem provoca cada acontecimento e quais regras reagem a ele.
3. **[Contextos delimitados](#3-contextos-delimitados)**: mostra como o domínio está dividido no FACOFFEE e quais eventos passam de um contexto para outro.

Os modelos usam apenas termos do glossário. A exceção são as seções 2 e 3, que também nomeiam contextos da arquitetura cujos termos não estão no glossário (Usuário e Notificação). Os diagramas estão em [Mermaid](https://mermaid.js.org/) e aparecem renderizados no GitHub, no GitLab e em editores com suporte a Mermaid.

## 1. Mapa conceitual

O mapa conceitual mostra os conceitos do domínio e as relações entre eles. Cada seta, lida junto com os conceitos das pontas, forma uma frase sobre o domínio, por exemplo: *Participante escolhe Tipo de cota*. O mapa usa apenas termos do glossário e não representa dados, banco de dados nem sistema.

```mermaid
%%{init: {"theme": "neutral"}}%%
flowchart TB

    Gestor(["Gestor"]) -- "também pode ser" --> Participante(["Participante"])
    Gestor -- "define" --> ValorDaCota(["Valor da cota"])

    Participante -- "escolhe" --> TipoDeCota(["Tipo de cota"])
    TipoDeCota -- "tem, a cada ano, um" --> ValorDaCota
    Participante -- "deve, todo mês, uma" --> Cota(["Cota"])
    ValorDaCota -- "dá o valor da" --> Cota

    Participante -- "faz" --> Consumo(["Consumo"])
    TipoDeCota -- "define o que entra no" --> Consumo
    Consumo -- "acontece na" --> Copa(["Copa"])

    Participante -- "tem as cotas quitadas por" --> Pagamento(["Pagamento"])
    Pagamento -- "por PIX tem" --> Comprovante(["Comprovante"])
    Participante -- "envia ao gestor" --> Comprovante
    Pagamento -- "quita" --> Cota
    Pagamento -- "quita" --> Complemento(["Complemento"])
    Pagamento -- "pago a mais vira" --> Credito(["Crédito"])
    Credito -- "abate automaticamente" --> Cota
    Credito -- "abate automaticamente" --> Complemento
    Cota -- "não quitada torna o participante" --> Pendente(["Pendente"])
    Complemento -- "não quitado torna o participante" --> Pendente

    Pagamento -- "entra na" --> Caixinha(["Caixinha"])
    Caixinha -- "tem" --> Saldo(["Saldo da caixinha"])
    Saldo -- "quando não basta, leva a um" --> Complemento

    Participante -- "paga" --> Gasto(["Gasto"])
    Compra(["Compra"]) -- "é um" --> Gasto
    Gasto -- "tem" --> Nota(["Nota"])
    Gasto -- "tem um" --> TipoDeGasto(["Tipo de gasto"])
    Gasto -- "pago pela caixinha sai da" --> Caixinha
    Gasto -- "pago do próprio bolso gera" --> Reembolso(["Reembolso"])
    Reembolso -- "sai da" --> Caixinha
```

### Contexto de cada conceito

| Contexto | Conceitos |
|---|---|
| **Participação** | Participante (situação e tipo de cota), Gestor, Tipo de cota, Valor da cota, Cota (quando passa a ser devida) |
| **Financeiro** | Participante (o que deve, o que foi quitado e o que tem de crédito), Cota (quando é quitada), Pagamento, Comprovante, Crédito, Pendente, Complemento, Caixinha, Saldo da caixinha, Gasto, Tipo de gasto, Compra, Nota, Reembolso |
| **Fora do sistema** | Consumo e Copa, que não são registrados |

### Decisões de modelagem

| Decisão | Motivo no glossário |
|---|---|
| O **Gestor** também pode ser **Participante**, mas não precisa. | Gestor é quem organiza a divisão dos custos. Só tem tipo de cota e cotas se pedir a entrada, como os demais. |
| **Pendente**, **Saldo da caixinha** e **Consumo** aparecem como conceitos. | São termos do glossário. Pendente e Saldo da caixinha são calculados a partir de outros conceitos; o Consumo não é medido nem anotado. |
| **Nota** e **Reembolso** ligam-se a **Gasto**, não só a Compra. | O reembolso cobre qualquer gasto pago do próprio bolso: compra, conserto, manutenção ou reposição. |
| A **Compra** é um dos gastos da copa, não um **Tipo de gasto**. | O gasto inclui compras de itens, além de conserto, manutenção e reposição. |
| **Gasto** tem um **Tipo de gasto**, não uma lista de itens. | Basta o valor total da nota; o tipo permite mostrar quanto saiu com cada coisa. |
| Um gasto pago do próprio bolso só sai da caixinha no **Reembolso**. | Assim o mesmo dinheiro não sai da caixinha duas vezes: uma no gasto e outra no reembolso. |
| **Cota** e **Complemento** são quitados por pagamento ou abatidos do **Crédito**. | O crédito é abatido automaticamente; para o participante deixar de estar pendente, basta a cota ou o complemento ser pago ou abatido. |
| O **Pagamento** pertence ao participante cujas cotas ele quita, não a quem entregou o dinheiro. | Às vezes alguém paga pelo outro; quem entregou não é guardado, e o nome no comprovante basta para o gestor conferir. Se alguém paga por mais de uma pessoa, o gestor registra um pagamento para cada uma. |
| O **Comprovante** enviado pelo participante só vira **Pagamento** quando o gestor confirma. | O gestor continua conferindo o comprovante; o participante só deixa de depender dele para registrar o envio. |
| **Participante** e **Cota** são tratados em dois contextos. | Em Participação importa se a pessoa participa e com qual tipo de cota; em Financeiro importa o que ela deve, o que foi quitado e o que tem de crédito. |
| O mapa mostra só as relações essenciais. | Ações do gestor, como receber pagamentos, solicitar complementos e fazer reembolsos, estão no glossário e no [Event Storming](#2-event-storming). |

## 2. Event Storming

O Event Storming foi enxugado para ter apenas os eventos que mudam algo no domínio. Situações que podem ser calculadas a partir desses eventos, como o crédito, as pendências e o saldo da caixinha, aparecem como leituras.

### Legenda

Os diagramas não usam cores nem formatos diferentes. Cada elemento é identificado pela marca no início do texto. Agregados, eventos e leituras trazem o contexto entre parênteses.

| Marca | Elemento | O que representa |
|---|---|---|
| ⚡ | Evento | Algo que aconteceu no domínio, escrito no passado. |
| ▶ | Comando | Uma ação que alguém decide fazer. |
| 👤 | Ator | Quem executa o comando. |
| ▣ | Agregado | O elemento que recebe o comando e garante as regras. |
| ⚙ | Política | Uma regra do tipo "quando isso acontece, então..."; inclui gatilhos de tempo. |
| 👁 | Leitura | A informação calculada que alguém consulta para decidir. |
| ⚠ | Ponto crítico | Uma dúvida ou risco que precisa ser validado. |

### 2.1 Participação

```mermaid
%%{init: {"theme": "neutral"}}%%
flowchart LR

    A1["👤 Participante"] --> C1["▶ Pedir entrada e escolher tipo de cota"] --> G1["▣ Participante (Participação)"] --> E1["⚡ Participante entrou"]
    A2["👤 Participante"] --> C2["▶ Trocar tipo de cota"] --> G2["▣ Participante (Participação)"] --> E2["⚡ Tipo de cota trocado"]
    A3["👤 Participante"] --> C3["▶ Pedir saída"] --> G3["▣ Participante (Participação)"] --> E3["⚡ Participante saiu"]
    A4["👤 Gestor, ou participante a pedido"] --> C4["▶ Desativar acesso"] --> X1["⚡ Usuário desativado (Usuário)"] --> P1["⚙ Quando o acesso é desativado, encerrar a participação"] --> G3
```

O acesso é desativado pelo gestor ou a pedido do próprio participante, no contexto Usuário. Em qualquer caso, a participação termina. Retornar é pedir a entrada de novo. As regras de troca, saída e retorno estão no agregado [Participante (Participação)](#agregados).

### 2.2 Cobrança e pagamento

```mermaid
%%{init: {"theme": "neutral"}}%%
flowchart LR

    P1["⚙ Todo início de mês"] --> G1["▣ Participante (Participação)"] --> E1["⚡ Cota devida"]
    A1["👤 Gestor"] --> C1["▶ Receber pagamento por PIX ou em dinheiro"] --> G2["▣ Participante (Financeiro)"] --> E2["⚡ Pagamento recebido"]
    A2["👤 Participante"] --> C2["▶ Enviar, editar ou cancelar comprovante"] --> G3["▣ Comprovante enviado (Financeiro)"] --> R4["👁 Comprovantes enviados (Financeiro)"]
    G3 -- "ao enviar" --> E3["⚡ Comprovante enviado"] --> P3["⚙ Avisar o gestor de cada comprovante enviado (Notificação)"]
    R4 --> A3["👤 Gestor"] --> C3["▶ Confirmar comprovante"] --> G3 --> G2
    P3 --> A3
    A3 --> C4["▶ Recusar comprovante"] --> G3
    G3 -- "ao recusar" --> E4["⚡ Comprovante recusado"] --> P4["⚙ Avisar o participante da recusa (Notificação)"]
    E1 --> R1["👁 Crédito e pendentes (Financeiro)"]
    E2 --> R1
    E2 --> R2["👁 Saldo da caixinha (Financeiro)"]
    E2 --> R3["👁 Caixinha do ano (Financeiro)"]
    R1 --> P2["⚙ Todo mês, avisar a cota devida e lembrar os pendentes (Notificação)"]
```

A cota passa a ser devida em Participação, que sabe o tipo de cota do participante naquele mês. Quem entra durante o mês também deve a cota daquele mês. Financeiro recebe o evento *Cota devida* com o valor e passa a cobrá-la.

O pagamento é sempre recebido pelo gestor, no agregado Participante (Financeiro) de quem tem as cotas quitadas: diretamente, com o dinheiro ou o comprovante entregue pelo participante ou por outra pessoa em nome dele, ou ao confirmar o comprovante que o participante enviou ([ADR 0030](../adr/0030-pagamento-iniciado-pelo-participante.md)). O comprovante enviado fica a confirmar e não conta como pagamento; enquanto isso, o participante pode editar o valor e o arquivo ou cancelar o envio. O gestor analisa cada comprovante uma vez só: ao confirmar, pode corrigir o valor, e vale o valor confirmado; ao recusar, informa o motivo, que o participante vê.

O gestor é avisado de cada comprovante enviado, com quem enviou e o valor, e o participante é avisado da análise: da confirmação, pelo aviso de *Pagamento recebido*, com o valor confirmado, e da recusa, com o valor e o motivo ([ADR 0031](../adr/0031-avisos-do-comprovante-enviado.md)). Editar e cancelar não geram aviso.

O crédito é abatido automaticamente: cada nova cota ou parte de complemento consome primeiro o crédito do participante, sem comando de ninguém.

Os pendentes são lembrados sem o gestor ([ADR 0027](../adr/0027-lembrete-aos-pendentes.md)). Quando a cota do mês entra na leitura *Crédito e pendentes* e o participante fica pendente, ele é avisado da cota devida; quem tem a cota abatida do crédito não é. A partir do dia 10, cada participante ativo pendente é lembrado uma vez no mês. Cada um é avisado só da própria situação, e lembrar não gera evento.

### 2.3 Gastos

```mermaid
%%{init: {"theme": "neutral"}}%%
flowchart LR

    A1["👤 Gestor ou outro participante"] --> C1["▶ Pagar compra, conserto, manutenção ou reposição"] --> G1["▣ Caixinha (Financeiro)"] --> E1["⚡ Gasto feito"]
    E1 --> P1["⚙ Se foi pago do próprio bolso, reembolsar quem pagou"] --> A2["👤 Gestor"] --> C2["▶ Reembolsar"] --> G2["▣ Caixinha (Financeiro)"] --> E2["⚡ Reembolso feito"]
    E1 -- "se pago pela caixinha" --> R1["👁 Saldo da caixinha (Financeiro)"]
    E2 --> R1
    E1 -- "se pago pela caixinha" --> R2["👁 Caixinha do ano (Financeiro)"]
    E2 --> R2
```

Quem registra o gasto informa o tipo de gasto. Na leitura *Caixinha do ano*, o gasto pago do próprio bolso conta no ano do reembolso, com o tipo do gasto reembolsado, porque é quando o dinheiro sai da caixinha.

### 2.4 Complemento

```mermaid
%%{init: {"theme": "neutral"}}%%
flowchart LR

    X1["⚡ Participante entrou / Participante saiu"] --> R3["👁 Participantes ativos (Financeiro)"]
    R1["👁 Saldo da caixinha (Financeiro)"] --> P1["⚙ Quando o saldo não cobre os gastos, pedir complemento"] --> A1["👤 Gestor"] --> C1["▶ Calcular e solicitar complemento"] --> G1["▣ Complemento (Financeiro)"] --> E1["⚡ Complemento solicitado"]
    R3 --> G1
    E1 -- "parte igual de cada participante" --> R2["👁 Crédito e pendentes (Financeiro)"]
```

O complemento é dividido entre todos os participantes ativos no momento da solicitação, inclusive os pendentes. Financeiro sabe quem participa porque acompanha os eventos *Participante entrou* e *Participante saiu*.

### 2.5 Valor da cota

```mermaid
%%{init: {"theme": "neutral"}}%%
flowchart LR

    R1["👁 Gastos do ano anterior e do ano atual (Financeiro)"] --> A1["👤 Gestor, antes de o ano começar"] --> C1["▶ Definir valor da cota"] --> G1["▣ Tipo de cota (Participação)"] --> E1["⚡ Valor da cota definido"]
    P1["⚙ Todo início de ano, repetir o valor que o gestor não definiu"] --> G1
```

O gestor consulta em Financeiro os gastos do ano atual, até agora, e os do ano anterior, e define o valor em Participação, antes de o ano começar; no primeiro ano de uso, a qualquer momento. Os participantes veem as mesmas leituras, *Gastos do ano anterior* e *Valores da cota*, para entender de onde vem o valor. Nenhum contexto consulta o outro diretamente. Se o gestor não define o valor de um tipo de cota até o início do ano, a política repete o valor do ano anterior e publica *Valor da cota definido*.

### Eventos

A coluna **Publicado para** indica quais contextos recebem o evento. Os eventos marcados como *interno* ficam só no contexto onde acontecem. Os contextos estão descritos na [seção 3](#3-contextos-delimitados).

| # | Evento | O que aconteceu | Contexto e agregado | Gatilho | Publicado para |
|---|---|---|---|---|---|
| 1 | **Valor da cota definido** | O gestor definiu o valor de um tipo de cota para um ano, ou a política repetiu o do ano anterior. | Participação: Tipo de cota | *Definir valor da cota* ou início do ano | Notificação |
| 2 | **Participante entrou** | Uma pessoa passou a participar, pela primeira vez ou retornando, com um tipo de cota. | Participação: Participante | *Pedir entrada e escolher tipo de cota* | Financeiro |
| 3 | **Tipo de cota trocado** | O participante mudou de só café para completa, ou o contrário. | Participação: Participante | *Trocar tipo de cota* | *interno* |
| 4 | **Participante saiu** | O participante pediu a saída ou teve o acesso desativado. | Participação: Participante | *Pedir saída* ou *Usuário desativado* | Financeiro |
| 5 | **Cota devida** | O participante passou a dever a cota do mês, com o valor do seu tipo de cota. | Participação: Participante | Início do mês | Financeiro |
| 6 | **Pagamento recebido** | O gestor recebeu dinheiro para as cotas de um participante, por PIX com comprovante ou em mãos. | Financeiro: Participante | *Receber pagamento por PIX ou em dinheiro* ou *Confirmar comprovante* | Notificação |
| 7 | **Complemento solicitado** | O gestor pediu um complemento; cada participante ativo passou a dever uma parte igual. | Financeiro: Complemento | Saldo da caixinha insuficiente | Notificação |
| 8 | **Gasto feito** | Alguém pagou uma compra, um conserto, uma manutenção ou uma reposição, com dinheiro da caixinha ou do próprio bolso, e guardou a nota, com o tipo de gasto. | Financeiro: Caixinha | *Pagar compra, conserto, manutenção ou reposição* | *interno* |
| 9 | **Reembolso feito** | O gestor devolveu o valor a quem pagou um gasto do próprio bolso. | Financeiro: Caixinha | Gasto pago do próprio bolso | Notificação |
| 10 | **Comprovante enviado** | O participante enviou o próprio comprovante ao gestor, com o valor pago; fica a confirmar. | Financeiro: Comprovante enviado | *Enviar comprovante* | Notificação |
| 11 | **Comprovante recusado** | O gestor recusou o comprovante enviado pelo participante, com o motivo; não conta como pagamento. | Financeiro: Comprovante enviado | *Recusar comprovante* | Notificação |

O contexto Participação também recebe um evento do contexto Usuário:

| Evento | O que aconteceu | Contexto de origem | Efeito no domínio |
|---|---|---|---|
| **Usuário desativado** | O acesso de uma pessoa ao FACOFFEE foi desativado, pelo gestor ou a pedido da própria pessoa. | Usuário | Se a pessoa estiver participando, a participação é encerrada (*Participante saiu*). |

### Leituras

| Leitura | Contexto | Como é calculada | Quem usa e para quê |
|---|---|---|---|
| **Crédito e pendentes** | Financeiro | Para cada participante: pagamentos recebidos menos cotas devidas e partes de complementos. Se o resultado é positivo, é crédito; se é negativo, o participante está pendente. | O gestor, para acompanhar quem deve; o participante, para saber a própria situação; Notificação, para avisar a cota devida e lembrar os pendentes, cada um só da própria situação. |
| **Saldo da caixinha** | Financeiro | Pagamentos recebidos menos gastos pagos pela caixinha e reembolsos feitos. | O gestor, para decidir se precisa pedir complemento; os participantes, para acompanhar. |
| **Caixinha do ano** | Financeiro | Saldo da caixinha no início do ano, pagamentos recebidos no ano, o que saiu no ano por tipo de gasto (gastos pagos pela caixinha e reembolsos feitos) e o saldo no fim do ano, que é o do início mais o que entrou menos o que saiu. | Todos os participantes, para acompanhar quanto entrou, quanto saiu com cada coisa e quanto sobrou. Mostra só totais, sem a situação de ninguém. |
| **Gastos do ano anterior** | Financeiro | Soma dos gastos feitos no ano anterior, no total e por tipo de gasto. | O gestor, para definir o valor da cota; todos os participantes, para entender de onde vem o valor de cada tipo de cota. Mostra só totais, sem a situação de ninguém. |
| **Gastos do ano atual** | Financeiro | Soma dos gastos feitos no ano atual, até agora, contados como os do ano anterior. | O gestor, para definir o valor da cota do ano seguinte (RN-FIN-38). |
| **Valores da cota** | Participação | O valor de cada tipo de cota no ano atual, ou num ano pedido. | Todos os participantes, para saber quanto custa cada tipo de cota e compará-lo com os gastos do ano anterior; o gestor, para ver o que já definiu para o ano seguinte. |
| **Comprovantes enviados** | Financeiro | Os comprovantes enviados pelos participantes, com a situação de cada um: a confirmar, confirmado (com o valor confirmado) ou recusado (com o motivo). | O gestor, só os a confirmar, para analisar; o participante, só os próprios, para acompanhar. |
| **Participantes ativos** | Financeiro | Quem entrou e ainda não saiu, segundo os eventos de Participação. | O complemento, para ser dividido em partes iguais. |
| **Participantes** | Participação | Quem já participou, se participa agora e com qual tipo de cota no mês atual, com a troca que ainda espera o mês seguinte. | Só o gestor, para saber quem participa e com qual tipo de cota (RN-PAR-17). |

### Agregados

| Agregado | Contexto | O que reúne | Regras que garante ([docs/requisitos/](../requisitos/README.md)) |
|---|---|---|---|
| **Participante** | Participação | Situação, tipo de cota e cotas devidas | [RN-PAR-05](../requisitos/participacao/trocar-tipo-de-cota.md#rn-par-05-a-troca-de-tipo-só-vale-a-partir-do-mês-seguinte), [RN-PAR-09](../requisitos/participacao/dever-a-cota-do-mes.md#rn-par-09-a-cota-é-devida-todo-início-de-mês-enquanto-a-pessoa-participa), [RN-PAR-11](../requisitos/participacao/dever-a-cota-do-mes.md#rn-par-11-o-valor-da-cota-é-o-do-tipo-de-cota-do-participante-naquele-mês-conforme-o-valor-do-ano), [RN-PAR-12](../requisitos/participacao/dever-a-cota-do-mes.md#rn-par-12-depois-de-devida-a-cota-não-muda), [RN-PAR-07](../requisitos/participacao/sair-da-copa.md#rn-par-07-deixa-de-participar-quem-pede-a-saída), [RN-PAR-08](../requisitos/participacao/sair-da-copa.md#rn-par-08-o-acesso-desativado-encerra-a-participação), [RN-PAR-03](../requisitos/participacao/entrar-na-copa.md#rn-par-03-retornar-é-entrar-de-novo) |
| **Tipo de cota** | Participação | Valor de cada ano | [RN-PAR-13](../requisitos/participacao/definir-o-valor-da-cota.md#rn-par-13-só-o-gestor-define-o-valor-da-cota), [RN-PAR-14](../requisitos/participacao/definir-o-valor-da-cota.md#rn-par-14-o-valor-da-cota-não-muda-durante-o-ano), [RN-PAR-15](../requisitos/participacao/definir-o-valor-da-cota.md#rn-par-15-sem-definição-até-o-início-do-ano-repete-se-o-valor-do-ano-anterior) |
| **Participante** | Financeiro | Cotas devidas, pagamentos, partes de complementos e crédito | [RN-FIN-15](../requisitos/financeiro/credito-e-pendentes.md#rn-fin-15-o-que-for-pago-a-mais-vira-crédito), [RN-FIN-16](../requisitos/financeiro/credito-e-pendentes.md#rn-fin-16-o-crédito-abate-automaticamente-as-próximas-cotas-e-complementos), [RN-FIN-17](../requisitos/financeiro/credito-e-pendentes.md#rn-fin-17-pendente-é-quem-tem-cota-ou-complemento-não-pago-nem-abatido-sem-multa-nem-juros), [RN-FIN-18](../requisitos/financeiro/credito-e-pendentes.md#rn-fin-18-crédito-e-pendência-continuam-valendo-na-saída-e-no-retorno) |
| **Comprovante enviado** | Financeiro | Valor informado, arquivo e situação | [RN-FIN-07](../requisitos/financeiro/enviar-comprovante.md#rn-fin-07-comprovante-a-confirmar-não-é-pagamento), [RN-FIN-08](../requisitos/financeiro/enviar-comprovante.md#rn-fin-08-o-gestor-confirma-ou-recusa-o-comprovante-enviado-uma-vez-só), [RN-FIN-09](../requisitos/financeiro/enviar-comprovante.md#rn-fin-09-ao-confirmar-o-gestor-recebe-o-pagamento-e-vale-o-valor-confirmado), [RN-FIN-10](../requisitos/financeiro/enviar-comprovante.md#rn-fin-10-a-recusa-tem-motivo-que-o-participante-vê), [RN-FIN-11](../requisitos/financeiro/enviar-comprovante.md#rn-fin-11-enquanto-a-confirmar-o-participante-edita-ou-cancela-o-envio-depois-não), [RN-FIN-12](../requisitos/financeiro/enviar-comprovante.md#rn-fin-12-o-gestor-só-confirma-o-arquivo-que-conferiu) |
| **Caixinha** | Financeiro | Gastos e reembolsos | [RN-FIN-22](../requisitos/financeiro/registrar-gasto-e-reembolsar.md#rn-fin-22-todo-gasto-tem-um-só-tipo-de-gasto), [RN-FIN-23](../requisitos/financeiro/registrar-gasto-e-reembolsar.md#rn-fin-23-todo-gasto-tem-nota-com-o-valor-total), [RN-FIN-24](../requisitos/financeiro/registrar-gasto-e-reembolsar.md#rn-fin-24-gasto-pago-do-próprio-bolso-gera-reembolso-e-só-sai-da-caixinha-no-reembolso), [RN-FIN-25](../requisitos/financeiro/registrar-gasto-e-reembolsar.md#rn-fin-25-só-o-gestor-reembolsa-uma-vez-por-gasto), [RN-FIN-30](../requisitos/financeiro/acompanhar-a-caixinha.md#rn-fin-30-todo-pagamento-entra-na-caixinha-todo-gasto-sai-dela-o-do-próprio-bolso-só-no-reembolso) |
| **Complemento** | Financeiro | Valor total e valor por participante | [RN-FIN-27](../requisitos/financeiro/solicitar-complemento.md#rn-fin-27-só-o-gestor-solicita-o-complemento), [RN-FIN-28](../requisitos/financeiro/solicitar-complemento.md#rn-fin-28-o-complemento-é-dividido-em-partes-iguais-entre-os-participantes-ativos-no-momento-inclusive-os-pendentes), [RN-FIN-29](../requisitos/financeiro/solicitar-complemento.md#rn-fin-29-quem-entra-depois-da-solicitação-não-deve-parte-quem-sai-depois-continua-devendo-a-sua) |

### Decisões do modelo enxuto

| Decisão | Efeito |
|---|---|
| Início do mês e início do ano são gatilhos de política, não eventos. | Saíram *Mês iniciado* e *Ano iniciado*. No FACOFFEE, quem dispara esses gatilhos é o agendador, um processo agendado na rede interna que chama Participação. |
| Crédito, pendência e saldo da caixinha são leituras calculadas. | Saíram os eventos de quitação, de crédito e de entrada e saída de dinheiro da caixinha. |
| O crédito é abatido automaticamente. | Não existem os eventos *Crédito abatido* e *Cota quitada*; a quitação aparece na leitura *Crédito e pendentes*. |
| O pagamento adiantado vira crédito, abatido mês a mês. | A regra de saída ("os meses pagos adiantado viram crédito") passa a acontecer sozinha. |
| Retornar é entrar de novo. | Saiu *Participante retornou*. |
| A compra é um dos gastos da copa. | *Compra feita* e *Gasto pago* viraram um só evento: *Gasto feito*. |
| O complemento já define a parte de cada participante. | *Complemento solicitado* e *Complemento devido* viraram um só evento. |
| Só a confirmação do comprovante enviado mexe no dinheiro. | Confirmar gera *Pagamento recebido*, o mesmo evento do pagamento recebido diretamente. *Comprovante enviado* e *Comprovante recusado* só avisam o gestor e o participante; editar e cancelar comprovante não geram evento. |
| Lembrar um pendente não muda nada no domínio. | Saiu *Pendente cobrado*. Lembrar os pendentes é uma política de Notificação sobre a leitura *Crédito e pendentes* ([ADR 0027](../adr/0027-lembrete-aos-pendentes.md)). |
| A desativação do acesso acontece no contexto Usuário, mas tem efeito em Participação. | *Usuário desativado* vem do contexto Usuário e é traduzido em *Participante saiu*. |
| Só vai para outros contextos o evento que alguém usa. | *Tipo de cota trocado* e *Gasto feito* ficam internos. *Cota devida* já leva o valor do tipo de cota, e o saldo da caixinha é calculado no próprio Financeiro. A exceção é *Valor da cota definido*: Notificação o recebe para avisar os participantes, mas ainda não envia o aviso ([RN-NOT-01](../requisitos/notificacao/avisar-os-participantes.md#rn-not-01-os-participantes-são-avisados-quando-o-valor-da-cota-é-definido)). |

## 3. Contextos delimitados

O FACOFFEE divide o domínio em três contextos de negócio e usa um contexto de apoio. O diagrama completo da arquitetura está em [arquitetura/visao-geral-v2.png](../arquitetura/visao-geral-v2.png).

| Contexto | Tipo | Responsabilidade | Termos do glossário |
|---|---|---|---|
| **Participação** | Negócio | Quem participa, com qual tipo de cota, quanto vale cada tipo e quais cotas são devidas a cada mês. | Participante, Gestor, Tipo de cota, Valor da cota, Cota |
| **Financeiro** | Negócio | O dinheiro: pagamentos, crédito, pendências, complementos, gastos, reembolsos e caixinha. | Pagamento, Chave PIX, Comprovante, Crédito, Pendente, Complemento, Caixinha, Saldo da caixinha, Gasto, Tipo de gasto, Compra, Nota, Reembolso |
| **Usuário** | Negócio | O acesso das pessoas ao FACOFFEE, autenticadas pelo login da universidade (Keycloak). | — |
| **Notificação** | Apoio | Os avisos aos participantes, por e-mail (WhatsApp previsto). | — |

### Mapa de contextos

```mermaid
%%{init: {"theme": "neutral"}}%%
flowchart LR

    LU["Login da universidade (Keycloak)"] -- "autenticação (OIDC)" --> U["Usuário"]
    U -- "Usuário desativado" --> P["Participação"]
    P -- "Participante entrou, Participante saiu, Cota devida" --> F["Financeiro"]
    P -- "Valor da cota definido" --> N["Notificação"]
    F -- "Pagamento recebido, Complemento solicitado, Reembolso feito, Comprovante enviado, Comprovante recusado" --> N
    N -. "consulta contatos e gestores" .-> U
    N -. "consulta pendentes" .-> F
```

As setas vão de quem publica para quem consome. As setas tracejadas são consultas: Notificação busca em Usuário o nome e o e-mail de cada participante a avisar ([ADR 0020](../adr/0020-envio-de-e-mails-da-notificacao.md)) e dos gestores ([ADR 0031](../adr/0031-avisos-do-comprovante-enviado.md)) e em Financeiro os participantes ativos pendentes, para avisar a cota devida e lembrá-los ([ADR 0027](../adr/0027-lembrete-aos-pendentes.md)). A dependência entre os contextos de negócio tem uma só direção: Usuário → Participação → Financeiro. Participação traduz *Usuário desativado* para a linguagem do domínio, encerrando a participação. Assim, o termo "usuário" não entra no modelo de Participação.

### Eventos entre contextos

| Contexto | Publica | Consome |
|---|---|---|
| **Usuário** | Usuário desativado | — |
| **Participação** | Participante entrou, Participante saiu, Cota devida, Valor da cota definido | Usuário desativado |
| **Financeiro** | Pagamento recebido, Complemento solicitado, Reembolso feito, Comprovante enviado, Comprovante recusado | Cota devida, Participante entrou, Participante saiu |
| **Notificação** | — | Valor da cota definido, Pagamento recebido, Complemento solicitado, Reembolso feito, Comprovante enviado, Comprovante recusado |

### Pontos críticos para validar

Nenhum no momento.

## Histórico de revisões

| Versão | Data | Alterações |
|---|---|---|
| 1.0 | 2026-10-09 | Primeira versão: modelo conceitual e Event Storming. |
| 1.1 | 2026-10-09 | Nota e Reembolso ligados a Gasto; Event Storming enxugado. |
| 2.0 | 2026-10-24 | Revisão a partir da arquitetura do FACOFFEE. Nova seção [3. Contextos delimitados](#3-contextos-delimitados), com mapa de contextos e eventos entre contextos. Agregados, eventos e leituras passam a indicar o contexto. O agregado Participante foi dividido entre Participação e Financeiro. O pagamento passa a ser recebido pelo gestor. A desativação do acesso encerra a participação. Nova leitura *Participantes do momento*. O ponto crítico sobre a divisão do complemento foi resolvido (participantes do momento da solicitação) e entrou o ponto crítico sobre a desativação do acesso. |
| 2.1 | 2026-10-24 | Decisões: o crédito é abatido automaticamente (ponto crítico fechado) e o complemento é dividido entre todos os participantes ativos. A leitura *Participantes do momento* passa a se chamar *Participantes ativos*. O acesso é desativado pelo gestor ou a pedido do participante, e isso encerra a participação (ponto crítico fechado). |
| 2.2 | 2026-10-24 | O diagrama de classes foi substituído por um [mapa conceitual](#1-mapa-conceitual). Pendente, Saldo da caixinha e Consumo passam a aparecer como conceitos. |
| 2.3 | 2026-10-24 | Usuário passa a ser contexto de negócio, alinhado à arquitetura e ao [ADR 0001](../adr/0001-arquitetura-servicos.md). O agendador é um processo agendado na rede interna que chama Participação. |
| 2.4 | 2026-10-25 | Quem entra durante o mês também deve a cota daquele mês. Sem definição do gestor até o início do ano, o valor da cota repete o do ano anterior ([ADR 0017](../adr/0017-gatilhos-de-tempo-do-agendador.md)). |
| 2.5 | 2026-10-25 | Notificação consulta os contatos em Usuário para enviar os avisos por e-mail ([ADR 0020](../adr/0020-envio-de-e-mails-da-notificacao.md)). |
| 2.6 | 2026-10-25 | Abertos os pontos críticos 1 (avisar o início da cobrança e lembrar os pendentes, #72) e 2 (pagamento feito por outra pessoa, #74), levantados na [Visão de produto](../produto/VISAO.md). Base atualizada para o glossário 2.4. |
| 2.7 | 2026-10-26 | Todo gasto tem um tipo de gasto (#73). Nova leitura *Caixinha do mês*, com o que entrou, o que saiu por tipo de gasto e o saldo no início e no fim do mês. Base atualizada para o glossário 2.5. |
| 2.8 | 2026-10-26 | Decisão: o pagamento pertence ao participante cujas cotas ele quita, mesmo quando outra pessoa paga; um pagamento por participante (ponto crítico 2 fechado, #74). Base atualizada para o glossário 2.6. |
| 2.9 | 2026-10-26 | A leitura *Gastos do ano anterior* passa a ser por tipo de gasto e serve também aos participantes. Nova leitura *Valores da cota* (Participação), com o valor de cada tipo de cota no ano (#77). |
| 2.10 | 2026-10-26 | Nova política de Notificação: avisar a cota devida e lembrar os pendentes, a partir da leitura *Crédito e pendentes*, que Notificação consulta em Financeiro ([ADR 0027](../adr/0027-lembrete-aos-pendentes.md)). Ponto crítico 1 fechado (#72). Base atualizada para o glossário 2.7. |
| 2.11 | 2026-10-26 | O participante envia o próprio comprovante, que o gestor confirma, recebendo o pagamento, ou recusa. Novos comandos *Enviar, editar ou cancelar comprovante*, *Confirmar comprovante* e *Recusar comprovante*, agregado *Comprovante enviado* e leitura *Comprovantes enviados*; *Pagamento recebido* também vem da confirmação, sem mudar o contrato ([ADR 0030](../adr/0030-pagamento-iniciado-pelo-participante.md), #87). Base atualizada para o glossário 2.8. |
| 2.12 | 2026-10-26 | Novos eventos *Comprovante enviado* e *Comprovante recusado*, de Financeiro para Notificação, com as políticas de avisar o gestor de cada comprovante enviado e o participante da recusa; Notificação consulta os gestores em Usuário ([ADR 0031](../adr/0031-avisos-do-comprovante-enviado.md), #88). Base atualizada para o glossário 2.9. |
| 2.13 | 2026-10-26 | A coluna *Regras que garante* dos agregados passa a apontar para as regras de negócio em [docs/requisitos/](../requisitos/README.md), por ID, sem repetir o texto ([ADR 0032](../adr/0032-requisitos-rastreaveis-em-bdd.md), #96). Base atualizada para o glossário 2.10. |
| 2.14 | 2026-10-27 | A leitura *Valores da cota* também responde por um ano pedido, para o gestor ver o que já definiu para o ano seguinte (RN-PAR-16). |
| 2.15 | 2026-10-28 | Nova leitura *Participantes* (Participação), só para o gestor, com o tipo de cota de cada um (RN-PAR-17, [ADR 0035](../adr/0035-normalizacao-da-api-publica.md)). O diagrama da arquitetura passa à [v2](../arquitetura/visao-geral-v2.png). |
| 2.16 | 2026-10-29 | A leitura *Caixinha do ano* substitui a *Caixinha do mês*: o que entrou, o que saiu por tipo de gasto e o saldo no início e no fim do ano ([ADR 0036](../adr/0036-caixinha-do-ano.md)). |
| 2.17 | 2026-12-26 | Revisão de coerência. O gestor deixa de ser papel de um participante: também pode ser participante. A compra é um dos gastos, não um tipo de gasto. No mapa conceitual, só o gasto pago pela caixinha sai dela direto. O gestor define o valor da cota antes de o ano começar, e *Valor da cota definido* é de um tipo de cota. Nova leitura *Gastos do ano atual*, para o gestor definir o valor do ano seguinte (RN-FIN-38). Base atualizada para o glossário 2.11 e o diagrama v2. |
