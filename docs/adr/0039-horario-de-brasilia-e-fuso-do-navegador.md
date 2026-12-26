# 0039. Horário de Brasília no domínio e fuso do navegador nas telas

- Status: Aceito
- Data: 2026-12-26

## Contexto

Pelo [ADR 0015](0015-fuso-horario-do-dominio.md), meses e anos viram à meia-noite do fuso local da copa, e as telas mostram todas as datas nesse mesmo fuso. Isso prende o FACOFFEE a uma cidade: quem o usa em outro lugar precisa antes trocar o fuso. E quem o abre de outro fuso, em viagem, vê datas que não são as do próprio relógio.

Forças em jogo:

- Uma regra precisa de um mês só para todos. A cota de novembro não pode ser devida em momentos diferentes para cada pessoa, e o servidor não sabe em que fuso cada uma está.
- A data de um acontecimento, como o envio de um comprovante, a pessoa lê no relógio dela.

## Decisão

Substitui o ADR 0015.

- **No domínio, o horário de Brasília**: meses e anos viram à meia-noite de `America/Sao_Paulo` em Participação, Financeiro e Notificação, e é nele que se conta a hora a partir da qual saem os lembretes ([ADR 0027](0027-lembrete-aos-pendentes.md)).
- **Nas telas, o fuso do navegador**: o dia de um acontecimento (comprovante enviado, gasto registrado, complemento solicitado) aparece no fuso de quem olha. O mês e o ano que vêm de uma regra, como os da cota e os da caixinha do ano, continuam os de Brasília.
- Instantes continuam em UTC no banco, na API e nos eventos. Só a conversão para mês, ano e hora usa o fuso, com `Intl.DateTimeFormat`, sem dependência nova, e cada contexto tem a sua, sem código compartilhado.

## Consequências

Ganhos:

- O horário oficial do país serve a qualquer cidade, sem mudar o código.
- Cada pessoa vê a data que o relógio dela marcava.
- Usar o nome IANA, não um deslocamento fixo, acompanha uma eventual volta do horário de verão.

Custos:

- Fora do horário de Brasília, perto da meia-noite, a data na tela pode ser de um mês e a regra valer para outro. Com o relógio uma hora atrás, o gasto registrado às 23h30 de 31 de dezembro aparece em 31/12 e conta no ano seguinte.
- Todo contexto que calcular meses precisa usar o mesmo fuso.

Riscos:

- Uma imagem Node sem dados completos de fuso (ICU reduzido) quebraria a conversão; as imagens oficiais do Node trazem o ICU completo.
