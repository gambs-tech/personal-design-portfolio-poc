# Design Portfolio Site • Dez 26

**Versão:** 0.1.0 · **Status:** draft · **Última atualização:** 2026-12-07

Entrega V0 do portfólio pessoal de design, extraída do canvas **AI-PoC** do Figma. Cobre a homepage e o template de artigo/case, com regras de responsividade (1280 e ≥1440), idioma global PT-BR/EN-US, header fixo, cards clicáveis e transições Push.

- Origem: [Figma — Design portfolio site • Dez 26](https://www.figma.com/design/bpDus1NgPOkeukuEdhAKRl/Design-portfolio-site-%E2%80%A2-Dez-26?node-id=0-1)
- `fileKey`: `bpDus1NgPOkeukuEdhAKRl`
- Especificação: [spec/design-spec.md](spec/design-spec.md)
- Tokens: [tokens/tokens.json](tokens/tokens.json) · [tokens/tokens.css](tokens/tokens.css)
- Canvas: [nodes/node-0-1/design-spec.md](nodes/node-0-1/design-spec.md)
- Homepage: [nodes/node-8-573-homepage/design-spec.md](nodes/node-8-573-homepage/design-spec.md)
- Artigo: [nodes/node-12-1061-article-projeto-orquestracao/design-spec.md](nodes/node-12-1061-article-projeto-orquestracao/design-spec.md)

## Regras de UX documentadas nos noteboxes

| ID | Regra |
|---|---|
| UX-01 | Header fixo; rolagem passa por trás; centralizado com padding lateral. |
| UX-02 | Card inteiro abre o artigo com Push left. |
| UX-03 | No artigo, header fixo e corpo com scroll vertical. |
| UX-04 | Em ≥1440×1024, hero com padding 130 e conteúdo centralizado. |
| UX-05 | Idioma global PT-BR/EN-US, padrão PT-BR, persistente. |
| UX-06 | Nav “Sobre mim” retorna à homepage com Push right. |

## O que está pronto

- 16 seções da spec, com estados de componente, acessibilidade WCAG 2.2 AA e 28 critérios de aceite.
- Tokens em três camadas (`primitive` → `semantic` → `component`), sincronizados em JSON e CSS.
- Specs por nó para homepage, artigo e canvas.
- Ajuste de contraste documentado: texto sobre âmbar usa `#303030` em vez de `#444444`.

## Pendências que não bloqueiam o build

- Copy final dos 3 cards e do artigo.
- Imagens finais e logo definitivo.
- Currículo em PDF.
- Destino real de “Contatos”.
- Tradução EN-US.

Consulte a seção 15 da spec para riscos, suposições e questões abertas.
