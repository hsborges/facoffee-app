# Documentação

Ordem de leitura sugerida: do porquê (produto) ao como (domínio, requisitos, arquitetura, design). Cada documento cita só os que vêm antes dele ([ADR 0040](adr/0040-precedencia-entre-os-documentos.md)).

| Pasta | Documento | Conteúdo |
|---|---|---|
| `produto/` | [Visão de produto](produto/VISAO.md) | Problema, pessoas, prioridades, métricas e escopo |
| `dominio/` | [Glossário](dominio/GLOSSARIO.md) | Linguagem ubíqua e nomes nos contratos de eventos |
| `dominio/` | [Modelos de domínio](dominio/MODELOS.md) | Mapa conceitual, Event Storming e contextos delimitados |
| `requisitos/` | [Requisitos](requisitos/README.md) | Requisitos funcionais, regras de negócio e não funcionais em BDD, rastreados por ID até os testes |
| `arquitetura/` | [Visão geral v2](arquitetura/visao-geral-v2.png) | Diagrama dos serviços, editável no Excalidraw ([`visao-geral-v2.excalidraw`](arquitetura/visao-geral-v2.excalidraw); o PNG também traz a cena). A [v1](arquitetura/visao-geral.png) ([`visao-geral.excalidraw`](arquitetura/visao-geral.excalidraw)), do desenho inicial, fica como histórico |
| `adr/` | [ADRs](adr/README.md) | Decisões de arquitetura |
| `design/` | [Design System](design/DESIGN_SYSTEM.md) | Identidade visual, cores, tipografia e componentes; logo em [`facoffee-logo.svg`](design/facoffee-logo.svg) |
| `design/` | [Protótipo](design/PROTOTYPE.md) | Protótipo navegável das telas, no celular e no desktop |
