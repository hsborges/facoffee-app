# FACOFFEE Prototype

Protótipo navegável das telas do FACOFFEE, feito no Claude Design a partir da [visão de produto](../produto/VISAO.md), do [glossário](../dominio/GLOSSARIO.md), dos [requisitos](../requisitos/README.md) e do [Design System](DESIGN_SYSTEM.md).

- **Protótipo:** [FACOFFEE Design](https://claude.ai/artifact/7ypfHujXYVCwRNjhknVJXb), um canvas do Claude Design, fonte única das telas. Só abre para o time do FACOFFEE no Claude; para os demais, a referência das telas é o `web/`, que o implementa.
- **Status:** implementado no `web/`, menos [o que ficou de fora](#o-que-ficou-de-fora). O canvas acompanha o `web/`: mudança de tela atualiza o canvas no mesmo PR ([AGENTS.md](../../AGENTS.md#protótipo)).

## O que tem

Uma fileira do canvas por grupo de telas:

| Fileira | Telas |
| :--- | :--- |
| Fundamentos e entrada | Cores, tipografia, situação, ações, campos e ícones; página inicial antes do login |
| Visão do participante | Entrar na copa, Minha situação, Enviar comprovante, Caixinha, Registrar gasto, Menu da conta, Confirmação de ação crítica e Desativar meu acesso, no celular |
| Visão do gestor | Escolher a visão, Participantes, Conferir comprovante, Receber pagamento, Gastos, Registrar gasto, Solicitar complemento e Valor da cota, no celular; a Caixinha é a mesma da visão do participante |
| Desktop · visão do participante | Entrar na copa, Minha situação, Enviar comprovante, Caixinha, Registrar gasto e Desativar meu acesso a partir de `48rem`, com menu lateral |
| Desktop · visão do gestor | Escolher a visão, Participantes, Conferir comprovante, Receber pagamento, Gastos, Registrar gasto, Solicitar complemento e Valor da cota a partir de `48rem`, com tabelas |

No modo Play, os botões e menus levam de uma tela à outra.

## O que muda em relação ao que já estava decidido

| No protótipo | Onde ficou decidido |
| :--- | :--- |
| Menu inferior no celular e lateral no desktop; tarefas longas em subpáginas | [ADR 0034](../adr/0034-menu-inferior-no-celular-e-lateral-no-computador.md), que substitui a posição dos menus do [ADR 0029](../adr/0029-visoes-do-gestor-e-do-participante.md) |
| Cores Mocha texto (`#675F55`) e Espuma (`#F1E6D8`), selos de situação | [Design System](DESIGN_SYSTEM.md) |
| Valores rápidos ao enviar comprovante (1 mês, até dezembro, semestre) | RN-FIN-34 |
| Como a situação fica depois de enviar ou receber | RN-FIN-35 |
| Lista "Confira no comprovante", que libera *Confirmar*, e motivos comuns de recusa | RN-FIN-36 |
| Saldo da caixinha, e depois dos reembolsos, na tela Gastos | RN-FIN-37 |
| Caixinha do ano, com seletor de ano, e os gastos do ano anterior num expansível junto da cota | RN-FIN-31, RN-FIN-32, RN-FIN-33, [ADR 0036](../adr/0036-caixinha-do-ano.md) |
| *Caixinha* também no menu do gestor | RN-WEB-01, [ADR 0037](../adr/0037-caixinha-tambem-na-visao-do-gestor.md), que substitui as páginas da visão do gestor do [ADR 0029](../adr/0029-visoes-do-gestor-e-do-participante.md) |
| *Registrar um gasto que paguei* na Caixinha do participante | RN-FIN-26, que já valia pela API |
| Confirmação antes de toda ação crítica | RNF-12 |
| *Desativar meu acesso* numa página própria, pelo menu da conta, só na visão do participante | RN-USU-01 |
| Valor da cota mostra os valores do ano seguinte já definidos e só pede os tipos de cota que faltam | RN-PAR-14, RN-PAR-16 |
| Valor da cota mostra os gastos do ano atual, até agora, junto dos do ano anterior | RN-FIN-38 |
| Chave PIX da copa em Enviar comprovante | RN-FIN-39 |

## O que ficou de fora

Já tem dado na API; falta a tela:

- Simulação do valor da cota do ano seguinte com quem participa: `GET /api/participacao/participante` devolve o tipo de cota de cada um (RN-PAR-17).
- Contagens na escolha da visão: os comprovantes a confirmar, em `GET /api/financeiro/comprovante-enviado`, e a própria situação, em `GET /api/financeiro/participante/eu`.
- Meses que o crédito cobre ("Cobre as cotas de novembro e dezembro"), no card escuro de Minha situação: a tela mostra só o total, num card branco; o crédito vem de `GET /api/financeiro/participante/eu`, o tipo de cota, de `GET /api/participacao/participante/eu`, e o valor da cota, de `GET /api/participacao/valor-da-cota`.

Pede dado que a API ainda não devolve; entra quando a API devolver:

- Detalhe de cada participante em Participantes ("cobre até março", "setembro e outubro"), e as cotas do participante em Receber pagamento: o gestor só lê o total do crédito e da pendência.
- "O que está pendente" em Minha situação: a API não diz quais cotas já estão quitadas; a tela mostra todas as cotas e complementos.
- Valores da cota na página inicial: só quem está logado lê os valores.
- *Ver os gastos e as notas* na Caixinha: só o gestor lista os gastos.

"Todos são avisados por e-mail", ao definir o valor da cota, espera o aviso, que ainda não é enviado (RN-NOT-01).
