<p align="center"><img src="docs/design/facoffee-logo.svg" alt="FACOFFEE" width="240"></p>

# Sobre o FACOFFEE

*Um estudo de caso de técnicas avançadas de desenvolvimento com engenharia de software.*

O FACOFFEE é um sistema de código aberto para organizar a divisão dos custos da copa da Faculdade de Computação (FACOM) de uma universidade federal. Ele reúne, em um único projeto, técnicas de modelagem, arquitetura, teste e entrega de software.

Este documento apresenta o propósito do projeto, o problema que ele trata, a arquitetura e as técnicas, com a motivação, o objetivo, a aplicação e as consequências de cada uma. Em seguida, mostra as técnicas em conjunto, em uma regra de negócio, e indica quais adotar conforme o porte do projeto.

## Propósito

O FACOFFEE existe para apoiar o ensino de engenharia de software a estudantes da área de computação. Modelagem, arquitetura e testes costumam ser estudados em separado, com exemplos criados para cada tema. Em um sistema real, esses temas dependem uns dos outros: o modelo do *domínio*, que representa os conceitos e as regras do negócio, orienta a divisão em serviços, e os exemplos dos requisitos orientam os testes.

O projeto torna essas relações visíveis em um caso concreto. O problema é simples de entender, o que permite concentrar a atenção nas decisões de engenharia e nos seus custos.

### Objetivos de aprendizagem

Espera-se que, ao final, o estudante seja capaz de:

- explicar que problema cada técnica resolve, o que se ganha e o que se perde ao adotá-la;
- rastrear uma regra de negócio da especificação até o teste que a verifica;
- identificar os termos do domínio nas telas, nos testes e no código;
- avaliar uma decisão de arquitetura pelo contexto e pelas consequências;
- escolher as técnicas adequadas ao porte de um projeto.

## O problema

Professores e técnicos administrativos da FACOM dividem, por vontade própria, o custo do café e dos demais itens da copa. Um deles, o gestor, conduz todo o processo com mensagens no WhatsApp, anotações avulsas e a própria memória. Esse cenário, descrito por um personagem fictício, o gestor Andrew, traz quatro dificuldades:

- **Retrabalho:** cada pendência exige de 2 a 3 lembretes, e os comprovantes ficam espalhados nas conversas.
- **Incerteza:** o pagamento em dinheiro não deixa registro, e há casos de cobrança de quem já pagou.
- **Desgaste:** cobrar colegas é a parte mais incômoda da função.
- **Pouca transparência:** os participantes perguntam se estão em dia e quanto há em caixa, e não há onde consultar.

No FACOFFEE, cada participante escolhe um tipo de cota, *só café* ou *completa*, e deve o valor correspondente todo mês. Os pagamentos entram na *caixinha*, de onde saem os gastos. Quando o saldo não é suficiente, o gestor solicita um *complemento*, dividido entre os participantes.

O sistema responde às quatro dificuldades: reúne pagamentos e comprovantes em um só lugar, envia os lembretes por e-mail e mostra a cada participante a própria situação e o saldo da caixinha.

## Visão geral da arquitetura

O domínio é dividido em *contextos delimitados*: partes com um modelo próprio, dentro das quais cada termo tem um único significado. Cada contexto é um serviço com o próprio banco de dados, e os serviços se comunicam por *eventos de domínio*, mensagens que registram algo que já aconteceu no negócio, como *Pagamento recebido*. A Figura 1 mostra os quatro contextos e os principais eventos.

```mermaid
%%{init: {"theme": "neutral", "flowchart": {"rankSpacing": 30}}}%%
flowchart TB

    U["<b>Usuário</b><br>quem tem acesso"]
    P["<b>Participação</b><br>quem participa e as cotas do mês"]
    F["<b>Financeiro</b><br>pagamentos, gastos e caixinha"]
    N["<b>Notificação</b><br>avisos por e-mail"]

    U -- "Usuário desativado" --> P
    P -- "Participante entrou<br>Participante saiu<br>Cota devida" --> F
    F -- "Pagamento recebido<br>Complemento solicitado<br>Reembolso feito" --> N
```

**Figura 1.** Contextos do FACOFFEE e principais eventos. Cada seta vai do contexto que publica o evento para o que o consome.

A figura é uma simplificação: o [mapa de contextos](docs/dominio/MODELOS.md#mapa-de-contextos) traz todos os eventos e as consultas diretas entre serviços, e o [diagrama da arquitetura](docs/arquitetura/visao-geral-v2.png), a interface web e a infraestrutura.

Essa arquitetura é maior do que o problema exige: para os cerca de 25 participantes da copa, uma aplicação única seria suficiente. A escolha é proposital, para que as técnicas e os seus custos possam ser estudados em um sistema em funcionamento.

## As técnicas

Cada técnica ajuda a responder a uma pergunta do desenvolvimento.

| Técnica | Pergunta |
|---|---|
| [Visão de produto e proto-personas](#visão-de-produto-e-proto-personas) | Que problema resolver, e para quem? |
| [Linguagem ubíqua](#linguagem-ubíqua) | Todos dão o mesmo nome à mesma coisa? |
| [Event Storming e contextos delimitados](#event-storming-e-contextos-delimitados) | O que acontece no negócio, e quem responde por cada parte? |
| [Protótipo e Design System](#protótipo-e-design-system) | Como será a interação? |
| [Requisitos em BDD](#requisitos-em-bdd) | Qual é o comportamento esperado, com exemplos? |
| [Registros de decisão de arquitetura (ADRs)](#registros-de-decisão-de-arquitetura-adrs) | Por que a solução é esta? |
| [Serviços orientados a eventos](#serviços-orientados-a-eventos) | Como separar as partes e manter a comunicação entre elas? |
| [Isolamento do domínio](#isolamento-do-domínio) | Onde ficam as regras de negócio? |
| [Desenvolvimento guiado por testes (TDD)](#desenvolvimento-guiado-por-testes-tdd) | O código faz o que está especificado? |
| [Testes em três níveis](#testes-em-três-níveis) | O sistema funciona como um todo? |
| [GitHub flow e integração contínua](#github-flow-e-integração-contínua) | Como evoluir em equipe com estabilidade? |

## Técnicas para entender o problema

### Visão de produto e proto-personas

**Motivação.** Equipes tendem a começar pela solução. Para a copa, seria natural propor controle de estoque, medição de consumo ou multa por atraso. Nada disso alivia a principal dificuldade do gestor, que é cobrar os colegas, e a multa ainda transformaria um acordo voluntário em cobrança formal.

**Objetivo.** Definir, antes de telas e código, para quem o sistema existe, que problema ele resolve e como medir o resultado.

**No FACOFFEE.** A [visão de produto](docs/produto/VISAO.md) reúne o problema, as pessoas, as prioridades, as métricas e o que fica fora do escopo. Ela se apoia em *proto-personas*, personagens criados a partir do que a equipe sabe ou supõe sobre os usuários. O gestor Andrew é a principal.

**Consequências.** O escopo tem um critério explícito: estoque, consumo e multa ficam de fora, com o motivo registrado. A limitação é que uma proto-persona é uma hipótese: as suas respostas precisam de validação com usuários reais.

### Linguagem ubíqua

**Motivação.** O gestor usa "caixinha", "reserva" e "fundo" para o mesmo dinheiro. Sem um vocabulário comum, cada sinônimo pode dar origem a uma variável, uma tabela ou uma tela diferente.

**Objetivo.** Adotar, dentro de cada contexto, um único termo para cada conceito, usado em toda parte (daí *ubíqua*): nas conversas, nas telas, nos testes e no código. A prática faz parte do *Domain-Driven Design* (DDD), abordagem que organiza o software em torno do conhecimento do negócio.

**No FACOFFEE.** O [glossário](docs/dominio/GLOSSARIO.md) define cada termo, registra os sinônimos do gestor e aponta as regras relacionadas. O valor extra pedido aos participantes, por exemplo, chama-se *complemento* na tela, nos testes e no código.

**Consequências.** Pelo nome, é possível ir de uma regra ao código que a implementa. Em troca, o glossário exige manutenção: todo termo novo entra primeiro nele, e os eventos, nomeados em inglês, dependem de uma [tabela de tradução](docs/dominio/GLOSSARIO.md#nomes-nos-contratos-de-eventos).

### Event Storming e contextos delimitados

**Motivação.** Um termo pode mudar de significado conforme a área. Em Participação, *participante* é quem faz parte da copa com um tipo de cota; em Financeiro, é quem tem pagamentos, pendências e crédito. Um modelo único acumularia os dois sentidos e seria mais difícil de alterar.

**Objetivo.** Reconstruir a sequência de eventos do negócio, quem os provoca e o que reage a eles, em uma oficina que reúne quem conhece o negócio e quem desenvolve: é o *Event Storming*. Esse mapa orienta as fronteiras entre os contextos.

**No FACOFFEE.** Os [modelos de domínio](docs/dominio/MODELOS.md) reúnem o mapa de conceitos, os eventos e os contextos da Figura 1.

**Consequências.** Cada contexto tem um modelo pequeno, que pode ser entendido e alterado isoladamente. O custo é manter a tradução entre os modelos: Participação, por exemplo, converte o evento *Usuário desativado* em *Participante saiu*.

### Protótipo e Design System

**Motivação.** Alterar um desenho custa menos do que alterar uma tela implementada, e muitos problemas de fluxo só aparecem quando as pessoas veem a interface. Além disso, sem um padrão visual, cada tela tende a ter cores e componentes próprios.

**Objetivo.** Validar fluxo, textos e aparência antes da implementação e manter a consistência visual entre as telas.

**No FACOFFEE.** Mudanças grandes de tela começam por uma proposta no [protótipo](docs/design/PROTOTYPE.md), de acesso restrito ao time; para os demais leitores, a referência são as telas implementadas. O [Design System](docs/design/DESIGN_SYSTEM.md) define cores, tipografia e componentes, pensados primeiro para o celular.

**Consequências.** A revisão do protótipo também altera requisitos. É o caso da [caixinha do ano](docs/adr/0036-caixinha-do-ano.md), que substitui a do mês. Quando a revisão acontece depois do código, como nesse exemplo, tela e API precisam ser refeitas. O outro custo é manter protótipo, Design System e telas sincronizados a cada mudança.

### Requisitos em BDD

**Motivação.** "O complemento é dividido em partes iguais" parece uma regra completa, mas não diz o que fazer quando R$ 10,00 são divididos por três pessoas. Quem pede e quem implementa podem chegar a respostas diferentes.

**Objetivo.** Discutir cada regra com exemplos concretos, entre quem pede, quem desenvolve e quem testa, e registrá-los no formato *Dado, Quando, Então*. É a base do *Behavior-Driven Development* (BDD).

**No FACOFFEE.** O projeto adota, do BDD, o formato dos exemplos. Os [requisitos](docs/requisitos/README.md) ficam em um arquivo por funcionalidade. Cada regra tem um identificador, como RN-FIN-28 (regra de negócio 28 do contexto Financeiro), citado no nome do teste que a verifica. Uma verificação automática aponta as regras que nenhum teste cita, salvo as marcadas para revisão manual.

**Consequências.** Essa *rastreabilidade* permite localizar os testes de cada regra. Em troca, alterar uma regra exige mudar a especificação, o teste e o código em conjunto. Os cenários [não são executados como testes](docs/adr/0032-requisitos-rastreaveis-em-bdd.md): isso evita manter uma segunda suíte, mas o texto pode divergir do teste sem que a verificação perceba. Essa conferência cabe à revisão.

## Técnicas para projetar a solução

### Registros de decisão de arquitetura (ADRs)

**Motivação.** O código mostra a solução escolhida, mas não o contexto nem os motivos. Sem esse registro, a equipe rediscute decisões antigas ou as desfaz sem conhecer as consequências.

**Objetivo.** Documentar cada decisão relevante em um texto curto, versionado com o código, que descreve o contexto, a decisão e as consequências: o *Architecture Decision Record* (ADR).

**No FACOFFEE.** A decisão de um [ADR](docs/adr/README.md) aceito não é alterada: quando ela deixa de valer, um novo ADR a substitui, e o anterior permanece no histórico com essa indicação. É o caso do fuso horário das regras, em que o [ADR 0039](docs/adr/0039-horario-de-brasilia-e-fuso-do-navegador.md) substitui o [ADR 0015](docs/adr/0015-fuso-horario-do-dominio.md).

**Consequências.** Quem chega ao projeto compreende as razões da arquitetura e pode questioná-la com base no contexto original. O custo é a manutenção: um ADR desatualizado e sem indicação induz ao erro.

### Serviços orientados a eventos

**Motivação.** Em uma aplicação única, as partes são implantadas juntas e tendem a compartilhar tabelas. Alterar uma delas exige testar e publicar todas, e a falha de uma pode derrubar as demais.

**Objetivo.** Permitir que cada contexto evolua e seja implantado de forma independente e que a falha de um tenha efeito limitado sobre os outros. O meio são os eventos, que mantêm *baixo acoplamento* entre os serviços, isto é, pouca dependência de um em relação ao outro: quem publica um evento não precisa conhecer quem o consome.

**No FACOFFEE.** Os eventos passam por um *broker*, intermediário que guarda e entrega as mensagens, e o formato de cada um é definido em um [contrato versionado](contracts/events/README.md). Quando o gestor registra um pagamento, Financeiro publica *Pagamento recebido*, e Notificação envia o e-mail. O [ADR 0001](docs/adr/0001-arquitetura-servicos.md) registra a decisão. As poucas chamadas diretas entre serviços são exceções justificadas em outros ADRs, como o [0027](docs/adr/0027-lembrete-aos-pendentes.md), dos lembretes.

**Consequências.** Se Notificação ficar fora do ar, os pagamentos continuam a ser registrados: os eventos aguardam no broker, e os avisos são enviados quando o serviço volta. O isolamento não é total: toda requisição aos serviços depende de Usuário, que confere se a pessoa tem acesso, e nenhuma é atendida se ele cair ([ADR 0011](docs/adr/0011-acesso-desativado.md)). A separação também traz os custos de um sistema distribuído:

- **Consistência eventual:** por um intervalo, os serviços podem ter visões diferentes dos dados, que convergem quando os eventos são consumidos (*eventual* vem do inglês *eventually*, "por fim"). Quem acaba de entrar na copa, por exemplo, pode ainda não constar em Financeiro.
- **Dados duplicados:** nenhum serviço lê o banco de outro. Financeiro, por exemplo, mantém a própria lista de participantes ativos, atualizada pelos eventos de Participação.
- **Entrega repetida:** uma mensagem pode chegar mais de uma vez. O consumidor precisa ser *idempotente*: processá-la de novo não pode repetir o efeito.
- **Operação:** há vários serviços, bancos de dados e um broker para executar e monitorar, em vez de uma única aplicação.

### Isolamento do domínio

**Motivação.** Dividir um valor sem perder centavos não depende de banco de dados nem de interface. Quando a regra se mistura a esses detalhes, testá-la exige a infraestrutura em execução, e trocar uma biblioteca pode alterar o cálculo.

**Objetivo.** Manter as regras de negócio em *funções puras*: para a mesma entrada, devolvem sempre o mesmo resultado, sem alterar nada fora delas.

**No FACOFFEE.** Cada contexto separa o código em [quatro camadas](templates/service/README.md#estrutura): domínio (regras), aplicação (casos de uso), infraestrutura (banco de dados e mensagens) e API (rotas HTTP). O domínio não acessa banco de dados, rede nem relógio; recebe os dados como parâmetros.

**Consequências.** Os testes das regras são executados em milissegundos, sem infraestrutura. O custo é converter dados entre as camadas e manter mais arquivos, o que pesa em funcionalidades simples.

## Técnicas para construir e evoluir

### Desenvolvimento guiado por testes (TDD)

**Motivação.** Testes escritos depois do código tendem a confirmar o comportamento existente, inclusive os defeitos. Além disso, um defeito corrigido sem teste pode voltar em uma mudança futura.

**Objetivo.** Usar o teste para especificar o comportamento antes de implementá-lo, no ciclo *red, green, refactor*: escrever um teste que falha, implementar o suficiente para ele passar e melhorar o código com o teste como proteção.

**No FACOFFEE.** Pelas [práticas do time](AGENTS.md#tdd), toda funcionalidade inclui testes, e toda correção começa por um teste que reproduz o defeito. A saída da copa, por exemplo, descarta a troca de tipo de cota que ainda não vale: um teste [de unidade](services/participacao/src/domain/participante.test.ts) verifica a regra, e um [de integração](services/participacao/src/service.integration.test.ts), a gravação.

**Consequências.** Ver o teste falhar antes de implementar mostra que ele detecta a ausência do comportamento. Com o tempo, a suíte protege contra *regressões*, defeitos em algo que já funcionava, e documenta o comportamento esperado. O custo é um início mais lento e mais código para manter. Testes presos a detalhes de implementação também dificultam a refatoração.

### Testes em três níveis

**Motivação.** Cada tipo de teste detecta uma classe de falha. Um cálculo pode estar correto e não ser gravado, ou ser gravado e não aparecer na tela.

**Objetivo.** Equilibrar velocidade e realismo, com muitos testes rápidos para as regras e poucos testes lentos para os fluxos completos.

**No FACOFFEE.** Os testes se dividem em três níveis:

- **Testes de unidade** verificam uma parte isolada, como uma função ou um caso de uso, sem infraestrutura. São eles que cobrem as regras do domínio.
- **Testes de integração** verificam os serviços com banco de dados e broker reais.
- **Testes de ponta a ponta** operam o sistema pelo navegador, como um usuário. Há [um arquivo por funcionalidade](e2e/), que serve de teste de aceitação: confere se ela atende ao que está especificado.

**Consequências.** O nível em que a falha aparece ajuda a localizar a causa. Os testes de integração e de ponta a ponta exigem a infraestrutura em execução, e os últimos levam alguns minutos. Por isso, ficam [fora da verificação automática](docs/adr/0024-ci-no-github-actions.md) das mudanças e dependem de execução local.

### GitHub flow e integração contínua

**Motivação.** Uma mudança que fica muito tempo separada da versão principal diverge dela, e a integração tardia concentra conflitos e defeitos no fim do trabalho.

**Objetivo.** Integrar mudanças pequenas com frequência e verificar cada uma automaticamente, prática chamada de *integração contínua* (CI). Assim, a versão principal permanece estável.

**No FACOFFEE.** O projeto segue o *GitHub flow*: cada mudança parte de uma *issue*, que descreve o trabalho, é desenvolvida em uma *branch* curta, separada da principal, e volta a ela por *pull request*, o pedido de revisão e incorporação ([fluxo de trabalho](CONTRIBUTING.md#fluxo-de-branch-e-pr-github-flow)). Cada pull request passa por verificações de código, testes de unidade e build, e a incorporação só é liberada se tudo passar.

**Consequências.** Os defeitos aparecem em mudanças pequenas, mais fáceis de analisar, e o histórico registra o motivo de cada alteração. O custo é a espera pela verificação e pela revisão. A CI só detecta o que os testes cobrem, e a revisão por outra pessoa é um acordo do time, que a ferramenta não impõe.

## As técnicas em conjunto

Uma mesma regra de negócio aparece em várias etapas do projeto, da necessidade ao código. O exemplo a seguir usa a divisão do complemento entre os participantes. A ordem é a da leitura: no desenvolvimento, as etapas se repetem e se sobrepõem.

1. **Necessidade.** Quando a caixinha não cobre um gasto, como um conserto da máquina, o gestor precisa de um valor extra ([visão de produto](docs/produto/VISAO.md#o-que-o-produto-precisa-garantir)).
2. **Linguagem.** O glossário dá a esse valor o nome de [complemento](docs/dominio/GLOSSARIO.md#complemento).
3. **Modelo.** O [Event Storming](docs/dominio/MODELOS.md#24-complemento) atribui o complemento ao contexto Financeiro e identifica o evento *Complemento solicitado*.
4. **Especificação.** A regra [RN-FIN-28](docs/requisitos/financeiro/solicitar-complemento.md#rn-fin-28-o-complemento-é-dividido-em-partes-iguais-entre-os-participantes-ativos-no-momento-inclusive-os-pendentes) define quem divide o complemento, inclusive quem está *pendente* (com cota ou complemento não pago), e o que fazer com a sobra da divisão. Um trecho do cenário:

   ```gherkin
   Dado que Ana, Bia e Caio participam, e Bia está pendente
   Quando o gestor solicita um complemento de R$ 10,00
   Então as partes são R$ 3,34 para Ana, R$ 3,33 para Bia e R$ 3,33 para Caio
   ```

5. **Teste.** O [teste de unidade](services/financeiro/src/domain/complemento.test.ts) cita RN-FIN-28 no nome e espera 334, 333 e 333 centavos.
6. **Código.** A [função](services/financeiro/src/domain/complemento.ts) que satisfaz o teste é pura e distribui os centavos restantes, um por participante:

   ```ts
   export const dividir = (valor: number, participantes: readonly string[]): readonly Parte[] => {
     const base = Math.floor(valor / participantes.length);
     const resto = valor % participantes.length;
     return participantes.map((participanteId, i) => ({
       participanteId,
       valorEmCentavos: base + (i < resto ? 1 : 0),
     }));
   };
   ```

7. **Evento.** Financeiro publica [*Complemento solicitado*](contracts/events/finance.top-up-requested.v1.json) com a parte de cada participante, e Notificação envia os [e-mails](docs/requisitos/notificacao/avisar-os-participantes.md#rn-not-03-complemento-solicitado-avisa-cada-participante-da-sua-parte).
8. **Tela.** O gestor informa o valor total e aciona *Solicitar complemento*, com o mesmo termo do glossário ([código](web/src/gestor.tsx)).
9. **Aceitação.** O [teste de ponta a ponta](e2e/financeiro/solicitar-complemento.spec.ts) solicita um complemento pela interface e confere quanto cada participante passa a dever.
10. **Entrega.** Issues e pull requests registram cada mudança. A [issue #25](https://github.com/hsborges/facoffee-app/issues/25) descreve o complemento, e o [pull request #63](https://github.com/hsborges/facoffee-app/pull/63) contém o cálculo e o evento; e-mails, tela, identificador da regra e teste de ponta a ponta estão em outros pull requests. O [pull request #106](https://github.com/hsborges/facoffee-app/pull/106), da caixinha anual, reúne requisito, ADR, código, tela e testes em uma única mudança.

## Recomendações por porte de projeto

Adotar todas as técnicas de uma vez raramente é a melhor opção. A escolha depende da duração, do tamanho da equipe e da complexidade das regras:

- **Trabalho de poucas semanas:** um glossário curto, regras com exemplos, essas regras em funções puras e testes de unidade para elas. Em grupo, inclua a integração contínua, que custa pouco quando os testes são rápidos.
- **Projeto de alguns meses, com uma equipe:** acrescente visão de produto, Event Storming, protótipo das telas principais, ADRs e testes de ponta a ponta dos fluxos principais. Mantenha uma aplicação única, com os contextos separados em módulos.
- **Produto mantido por várias equipes:** serviços independentes e eventos se justificam quando as partes precisam ser implantadas, escalar ou falhar separadamente.

## Como estudar o repositório

1. Leia a [visão de produto](docs/produto/VISAO.md) e descreva o problema sem mencionar tecnologia.
2. Escolha três termos do [glossário](docs/dominio/GLOSSARIO.md) e localize-os nas telas, nos testes e no código.
3. Nos [modelos de domínio](docs/dominio/MODELOS.md), acompanhe um evento do contexto que o publica ao que o consome.
4. Escolha uma funcionalidade nos [requisitos](docs/requisitos/README.md) e refaça com ela o percurso do complemento.
5. Leia três [ADRs](docs/adr/README.md) e registre, para cada um, que decisão você tomaria e por quê.
6. [Execute o sistema](CONTRIBUTING.md#ambiente) no seu computador e use-o como gestor e como participante.
7. Altere uma regra: atualize o exemplo, escreva o teste que falha e só então mude o código.

## Uso e contribuição

O FACOFFEE é material da disciplina Técnicas Avançadas de Desenvolvimento de Software. O sistema é executado em um computador pessoal e não tem configuração de produção ([ADR 0038](docs/adr/0038-compose-so-de-desenvolvimento.md)). As pendências estão nas [issues](../../issues), que também recebem dúvidas e sugestões.

- [Documentação](docs/README.md): produto, domínio, requisitos, arquitetura, decisões e design.
- [Contribuindo](CONTRIBUTING.md): como executar, testar e propor mudanças, e o que trocar para usar o projeto em outra turma ou instituição.
- [Práticas de engenharia](AGENTS.md): as convenções que pessoas e agentes de IA seguem no repositório.

## Licença

[MIT](LICENSE). As fontes Inter e Montserrat, usadas nas telas, seguem a SIL Open Font License ([licenças](infra/keycloak/themes/facoffee/login/resources/fonts/)).
