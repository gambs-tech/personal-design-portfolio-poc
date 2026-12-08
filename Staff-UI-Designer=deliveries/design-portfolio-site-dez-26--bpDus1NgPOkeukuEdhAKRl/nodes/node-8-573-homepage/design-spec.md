# Homepage — nó 8:573

**Arquivo:** bpDus1NgPOkeukuEdhAKRl  
**Nó:** `8:573` · **Nome no Figma:** `1.0.MacBook Air - Small-DesktopDevice-Homepage`  
**Dimensões:** 1280 × 1201 px  
**Spec raiz:** `spec/design-spec.md` (regras globais, tokens, acessibilidade e QA)

## 1. Composição vertical

| Ordem | Bloco | Nó | Posição / altura | Regra |
|---|---|---|---|---|
| 1 | Header | `8:582` | y 10, 1200×99 | Fixo; fundo branco; raio 16; gutter 32 |
| 2 | Language toggle | `20:503` | logo abaixo do header, alinhado à direita, 94×41 | Global; BR-on por padrão |
| 3 | Hero | `8:583` | y 170, 1280×322 | Padding 50/40/40; título + ênfase + foto |
| 4 | Faixa de clientes | `8:587` | y 502, 1280×87 | 5 logos + 4 setas; padding vertical 24 |
| 5 | Grade de projetos | `12:957` | y 599, 1280×477 | 3 cards, largura 1072, gap 48, padding vertical 60 |
| 6 | Footer statement | `12:958` | y 1086, 1280×76 | Texto 32 px, gutter 40 |

## 2. Medidas canônicas (1280)

- Container: 1200 px; margem lateral de 40 px.
- Header: `top: 10px`, altura 99 px, padding lateral 32 px, raio 16 px, fundo `#ffffff`.
- Language toggle: 94×41 px, borda 1 px `#303030`, raio full, flags de 31×31 px.
- Hero: `padding: 50px 40px 40px`, gap 16 px; título 72/86.4 px, tracking -3%, largura 662 px; ênfase 16/22.4 px, largura 529 px.
- Foto: 196×208 px, raio circular, borda 3 px `#303030`, posicionada à direita (x 885).
- Faixa de clientes: logos 222×35 px e 71×39 px; setas 20×20 px; gap 24 px; largura total 1080 px.
- Grade: 1072 px, 3 colunas (~325/326 px), gap 48 px; cards com 391 px de altura.
- Card: padding 24 px, raio 8 px, borda 1 px `#d9d9d9`, fundo branco; mídia 160×160 px; gap 24 px; título 24/28.8 px; resumo 16/22.4 px; ação 40 px de altura.
- Footer: 32/38.4 px, alinhado à esquerda, gutter 40 px.

## 3. Componentes e estados

- **Header:** default, scrolled, menu aberto (mobile), hover/focus/active nas pills, focus no CTA e no idioma.
- **Hero:** loading (skeleton), imagem com erro (fallback), título extremo (3 linhas), foco apenas se o título virar link (não é o caso).
- **Faixa de clientes:** loading, logo com erro (nome em texto), vazio (ocultar seção), scroll por teclado no mobile.
- **Card:** default, hover, focus-visible, active, loading, imagem com erro; sem estado disabled.
- **Grade:** default, loading (3 skeletons), vazio (“Projetos em breve…”), erro (retry).
- **Footer:** default apenas.

## 4. Regras de UX do nó

| Regra | Origem | Implementação |
|---|---|---|
| Header fixo; rolagem passa por trás | `17:99` | `position: fixed`, fundo sólido, `z-index` alto, espaço reservado no topo |
| Card inteiro abre o artigo com Push left | `17:154` | `<a>` cobrindo o card; transição de página; sem link aninhado |
| Wide ≥1440: hero com padding 130 | `17:449` | Media query `min-width: 1440px`; container segue 1200 |
| Idioma global, padrão PT-BR | `20:517` | Estado persistido; `lang` atualizado; todos os textos traduzidos |
| Nav “Sobre mim” → homepage com Push right | `17:182` | Link com transição; `aria-current` na página atual |

## 5. Conteúdo real vs. pendente

- **Real:** título do hero, ênfase, navegação, “Currículo”, “Saber mais”, títulos dos 3 projetos, footer.
- **Pendente:** resumo dos cards 1–3, ação dos cards 2–3 (Figma mostra “Button”), imagem final de cada projeto, destino de “Contatos”, logo definitivo, currículo em PDF.

## 6. Critérios de aceite específicos

| ID | Requisito | Verificação | Prioridade |
|---|---|---|---|
| AC-H01 | Em 1280×1024, header = 1200×99 em `top: 10px`, hero com padding 50/40/40 e grade de 3 cards. | Medir com DevTools. | Must |
| AC-H02 | Em 1440×1024, hero tem 130 px de padding lateral e o conteúdo continua centralizado. | Medir padding e centralização. | Must |
| AC-H03 | Clicar em qualquer área do card (imagem, título, resumo, espaço vazio) abre o artigo. | Testar 4 pontos por card. | Must |
| AC-H04 | A faixa de clientes não gera overflow em 320 px. | `scrollWidth <= 320`; scroll contido. | Should |
| AC-H05 | O footer statement mantém 32 px e contraste AA sobre o âmbar. | Medir fonte e contraste. | Must |
| AC-H06 | O idioma BR-on é o estado inicial e o EN-on altera todos os textos da homepage. | Abrir em aba anônima e alternar. | Must |
