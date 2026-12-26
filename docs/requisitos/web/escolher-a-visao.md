# RF-WEB-01 Escolher a visão

- Contexto: Web · Para quem: Gestor e participantes
- Necessidades: Ver a própria situação (em dia, pendente, crédito); Saber quem está pendente, sem caçar comprovante ([Visão](../../produto/VISAO.md#o-que-o-produto-precisa-garantir)), cada uma na sua visão
- Termos: [Visão](../../dominio/GLOSSARIO.md#visão), [Gestor](../../dominio/GLOSSARIO.md#gestor), [Participante](../../dominio/GLOSSARIO.md#participante)
- Origem: [ADR 0029](../../adr/0029-visoes-do-gestor-e-do-participante.md), [ADR 0034](../../adr/0034-menu-inferior-no-celular-e-lateral-no-computador.md), [ADR 0037](../../adr/0037-caixinha-tambem-na-visao-do-gestor.md)

```gherkin
# language: pt
Funcionalidade: RF-WEB-01 Escolher a visão
  Para ver só as páginas da tarefa do momento,
  como gestor,
  quero escolher entre a visão do gestor e a do participante
  e trocar de uma para a outra sem sair do FACOFFEE.
```

A visão só organiza as páginas. O que cada pessoa pode ver e fazer está nas regras de cada funcionalidade, como RN-PAR-17 e RN-FIN-19.

## Regras

### RN-WEB-01 Cada visão mostra só as páginas dela

- Termo: [Visão](../../dominio/GLOSSARIO.md#visão) · Origem: [ADR 0037](../../adr/0037-caixinha-tambem-na-visao-do-gestor.md)

A *Caixinha* é a mesma página nas duas visões. A página que sai de outra, como *Enviar comprovante*, que sai de *Minha situação*, é da mesma visão que ela ([ADR 0034](../../adr/0034-menu-inferior-no-celular-e-lateral-no-computador.md)). *Desativar meu acesso* fica só na visão do participante (RN-USU-01).

```gherkin
# language: pt
Regra: RN-WEB-01 Cada visão mostra só as páginas dela

  Cenário: visão do participante
    Quando o gestor escolhe a visão do participante
    Então o menu tem só Minha situação e Caixinha

  Cenário: visão do gestor
    Quando o gestor escolhe a visão do gestor
    Então o menu tem só Participantes, Gastos, Caixinha e Valor da cota
```

### RN-WEB-02 O gestor escolhe a visão ao entrar e troca quando quiser

- Termo: [Visão](../../dominio/GLOSSARIO.md#visão) · Origem: [ADR 0029](../../adr/0029-visoes-do-gestor-e-do-participante.md)

A escolha vem antes de qualquer página e vale até fechar a aba; um novo login escolhe de novo. A troca fica no menu da conta, nas duas visões.

```gherkin
# language: pt
Regra: RN-WEB-02 O gestor escolhe a visão ao entrar e troca quando quiser

  Cenário: escolha
    Quando o gestor acessa o FACOFFEE
    Então escolhe a visão antes de ver qualquer página

  Cenário: troca
    Dado que o gestor está na visão do participante
    Quando troca de visão pelo menu da conta
    Então vê Participantes, na visão do gestor

  Cenário: novo login
    Dado que o gestor escolheu a visão do participante
    Quando acessa o FACOFFEE com um novo login
    Então escolhe a visão de novo
```

### RN-WEB-03 Quem não é gestor fica sempre na visão do participante

- Termo: [Visão](../../dominio/GLOSSARIO.md#visão) · Origem: [ADR 0029](../../adr/0029-visoes-do-gestor-e-do-participante.md), [ADR 0037](../../adr/0037-caixinha-tambem-na-visao-do-gestor.md)

Vale também para quem ainda não participa, que pede a entrada em *Minha situação* (RF-PAR-01).

```gherkin
# language: pt
Regra: RN-WEB-03 Quem não é gestor fica sempre na visão do participante

  Cenário: sem escolha nem troca
    Dado que Ana não é gestora
    Quando Ana acessa o FACOFFEE
    Então vê Minha situação, sem escolher a visão
    E o menu da conta não tem a troca de visão

  Cenário: página do gestor aberta pelo endereço
    Dado que Ana não é gestora
    Quando Ana abre Gastos pelo endereço
    Então a página não é encontrada
```

### RN-WEB-04 A página aberta pelo endereço mantém a visão escolhida, a menos que seja só da outra

- Termo: [Visão](../../dominio/GLOSSARIO.md#visão) · Origem: [ADR 0037](../../adr/0037-caixinha-tambem-na-visao-do-gestor.md)

A página que é só da outra visão leva o gestor a essa visão, e ele continua nela até trocar.

```gherkin
# language: pt
Regra: RN-WEB-04 A página aberta pelo endereço mantém a visão escolhida, a menos que seja só da outra

  Cenário: página das duas visões
    Dado que o gestor escolheu a visão do participante
    Quando abre a Caixinha pelo endereço
    Então continua na visão do participante

  Cenário: página só da outra visão
    Dado que o gestor escolheu a visão do participante
    Quando abre Gastos pelo endereço
    Então vai para a visão do gestor
    E continua nela ao abrir a Caixinha pelo menu
```
