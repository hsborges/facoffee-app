# 0040. Precedência entre os documentos

- Status: Aceito
- Data: 2026-12-26

## Contexto

Os documentos de `docs/` partem uns dos outros: a visão diz por que o FACOFFEE existe, o glossário nomeia o que ela descreve, os modelos organizam esses termos, e os requisitos usam os três. As referências, porém, iam nos dois sentidos. A visão citava o glossário, os modelos, os requisitos e os ADRs. Os modelos tinham a arquitetura como base, e o [ADR 0001](0001-arquitetura-servicos.md) diz que é ela que parte deles.

O caso maior eram as regras. Pelo [ADR 0032](0032-requisitos-rastreaveis-em-bdd.md), o glossário e os modelos apontavam para cada regra, e a regra já apontava para o seu termo e a sua origem: a mesma ligação, mantida à mão dos dois lados.

Forças em jogo:

- Um documento que cita os seguintes não pode ser lido nem aceito antes deles, e muda quando eles mudam.
- Nada verificava as listas do glossário: faltavam 30 das 93 ligações que deveriam existir.
- A rastreabilidade continua necessária, da necessidade até o teste.

## Decisão

Cada documento cita só os que vêm antes dele, nesta ordem:

1. visão de produto;
2. glossário;
3. modelos de domínio;
4. requisitos;
5. Design System e protótipo.

Substitui, no ADR 0032, só a ligação do glossário e dos modelos com as regras: eles deixam de listá-las. A ligação fica do lado da regra, nos campos **Termo** e **Origem**. O resto do ADR 0032 continua valendo.

Ficam fora dessa ordem:

- **ADRs**: registram decisões de qualquer etapa e citam o que for preciso. São citados dos requisitos em diante.
- **Origem de um requisito**: aponta para onde a regra nasceu, mesmo que seja num documento posterior, como o protótipo.
- **Nomes nos contratos de eventos**: a tabela continua no glossário, pelo [ADR 0006](0006-contratos-dos-eventos-em-ingles.md), e cita os contratos que a usam.

## Consequências

Ganhos:

- Cada documento pode ser lido e aceito antes dos seguintes.
- Regra nova ou renomeada muda só em `docs/requisitos/`; o glossário e os modelos mudam quando o domínio muda.

Custos:

- O glossário não mostra mais as regras de um termo. Para vê-las, é preciso buscar o termo em `docs/requisitos/`; o comando está no [índice](../requisitos/README.md).

Riscos:

- O `pnpm lint` não verifica essa ordem. A revisão do PR confere.
