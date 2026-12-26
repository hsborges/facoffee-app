# RF-FIN-06 Acompanhar a caixinha

- Contexto: Financeiro · Para quem: Todos
- Necessidades: Resumo do ano: entrou, saiu e sobrou; Embasar o valor da cota do ano ([Visão](../../produto/VISAO.md#o-que-o-produto-precisa-garantir))
- Termos: [Caixinha](../../dominio/GLOSSARIO.md#caixinha), [Saldo da caixinha](../../dominio/GLOSSARIO.md#saldo-da-caixinha), [Tipo de gasto](../../dominio/GLOSSARIO.md#tipo-de-gasto)
- Origem: leituras *Saldo da caixinha*, *Caixinha do ano*, *Gastos do ano anterior* e *Gastos do ano atual* ([Modelos](../../dominio/MODELOS.md#leituras)), [ADR 0036](../../adr/0036-caixinha-do-ano.md)

```gherkin
# language: pt
Funcionalidade: RF-FIN-06 Acompanhar a caixinha
  Para saber quanto entrou, quanto saiu com cada coisa e quanto sobrou,
  como participante,
  quero ver a caixinha de cada ano, com os gastos do ano anterior,
  sem ver a situação de ninguém.
```

## Regras

### RN-FIN-30 Todo pagamento entra na caixinha; todo gasto sai dela, o do próprio bolso só no reembolso

- Termo: [Caixinha](../../dominio/GLOSSARIO.md#caixinha), [Pagamento](../../dominio/GLOSSARIO.md#pagamento), [Gasto](../../dominio/GLOSSARIO.md#gasto), [Reembolso](../../dominio/GLOSSARIO.md#reembolso), [Complemento](../../dominio/GLOSSARIO.md#complemento) · Origem: glossário, agregado Caixinha (Financeiro)

O saldo da caixinha é tudo o que entrou menos tudo o que saiu: pagamentos recebidos, de cotas ou de complementos, menos gastos pagos pela caixinha e reembolsos feitos. O gasto pago do próprio bolso só sai no reembolso (RN-FIN-24).

```gherkin
# language: pt
Regra: RN-FIN-30 Todo pagamento entra na caixinha; todo gasto sai dela, o do próprio bolso só no reembolso

  Cenário: saldo
    Dado que foram recebidos R$ 500,00 em pagamentos
    E um gasto de R$ 100,00 foi pago pela caixinha
    E um reembolso de R$ 50,00 foi feito
    Então o saldo da caixinha é R$ 350,00

  Cenário: saldo negativo
    Dado que foram recebidos R$ 100,00 em pagamentos
    Quando um gasto de R$ 150,00 é pago pela caixinha
    Então o saldo da caixinha é -R$ 50,00
```

### RN-FIN-31 A caixinha acumula de um ano para o outro

- Termo: [Caixinha](../../dominio/GLOSSARIO.md#caixinha) · Origem: glossário, leitura *Caixinha do ano*

```gherkin
# language: pt
Regra: RN-FIN-31 A caixinha acumula de um ano para o outro

  Cenário: saldo no início do ano
    Dado que o saldo no fim de 2025 é R$ 350,00
    Então o saldo no início de 2026 é R$ 350,00
    E o saldo no fim de 2026 é o do início mais o que entrou menos o que saiu em 2026
```

### RN-FIN-32 A caixinha do ano mostra a todos o que entrou, o que saiu por tipo de gasto e o que sobrou, sem a situação de ninguém

- Termo: [Caixinha](../../dominio/GLOSSARIO.md#caixinha), [Tipo de gasto](../../dominio/GLOSSARIO.md#tipo-de-gasto) · Origem: [ADR 0036](../../adr/0036-caixinha-do-ano.md), [Visão, princípio 5](../../produto/VISAO.md#princípios-de-produto)

```gherkin
# language: pt
Regra: RN-FIN-32 A caixinha do ano mostra a todos o que entrou, o que saiu por tipo de gasto e o que sobrou, sem a situação de ninguém

  Cenário: participante vê o resumo do ano
    Dado que em 2026 entraram R$ 300,00 e saíram R$ 80,00 em café e R$ 20,00 em reposição
    Quando Ana, participante, consulta a caixinha de 2026
    Então vê R$ 300,00 que entraram, R$ 80,00 em café, R$ 20,00 em reposição e o saldo no início e no fim
    E não vê quem pagou nem quem está pendente
```

### RN-FIN-33 Os gastos do ano anterior, por tipo de gasto, ficam visíveis a todos

- Termo: [Gasto](../../dominio/GLOSSARIO.md#gasto) · Origem: leitura *Gastos do ano anterior* ([Modelos](../../dominio/MODELOS.md#leituras)), [ADR 0036](../../adr/0036-caixinha-do-ano.md)

Embasam o valor da cota do ano (RF-PAR-05). Contam os gastos registrados no ano, pagos pela caixinha ou do próprio bolso, mesmo os ainda não reembolsados. Por isso o total pode ser diferente do que saiu da caixinha no ano (RN-FIN-32).

```gherkin
# language: pt
Regra: RN-FIN-33 Os gastos do ano anterior, por tipo de gasto, ficam visíveis a todos

  Cenário: participante vê os gastos do ano anterior
    Dado que em 2025 foram registrados gastos de R$ 1.200,00 em café e de R$ 300,00 em conserto e manutenção
    Quando Ana, participante, consulta a caixinha em 2026
    Então vê o total de R$ 1.500,00 e o valor de cada tipo de gasto em 2025
```

### RN-FIN-38 Os gastos do ano atual, até agora, embasam a cota do ano seguinte

- Termo: [Gasto](../../dominio/GLOSSARIO.md#gasto), [Valor da cota](../../dominio/GLOSSARIO.md#valor-da-cota) · Origem: leitura *Gastos do ano atual* ([Modelos](../../dominio/MODELOS.md#leituras))

O gestor define a cota do ano seguinte antes de o ano atual acabar (RF-PAR-05). Por isso vê, em *Valor da cota*, os gastos do ano atual até agora, contados como os do ano anterior (RN-FIN-33), e os do ano anterior, que já está completo.

```gherkin
# language: pt
Regra: RN-FIN-38 Os gastos do ano atual, até agora, embasam a cota do ano seguinte

  Cenário: gestor vai definir a cota do ano seguinte
    Dado que em 2025 foram registrados gastos de R$ 1.500,00
    E que em 2026, até agora, foram registrados gastos de R$ 1.000,00 em café e de R$ 200,00 em reposição
    Quando o gestor vai definir o valor da cota de 2027
    Então vê o total de R$ 1.200,00 em 2026 até agora, com o valor de cada tipo de gasto
    E vê o total de R$ 1.500,00 em 2025
```
