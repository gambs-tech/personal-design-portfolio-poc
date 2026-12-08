# Artigo / Case — nó 12:1061

**Arquivo:** bpDus1NgPOkeukuEdhAKRl  
**Nó:** `12:1061` · **Nome no Figma:** `1.1.MacBook Air - Small-DesktopDevice-ArticleProjetodeOrquestração`  
**Dimensões:** 1280 × 1982 px  
**Spec raiz:** `spec/design-spec.md` (regras globais, tokens, acessibilidade e QA)

## 1. Composição vertical

| Ordem | Bloco | Nó | Posição / altura | Regra |
|---|---|---|---|---|
| 1 | Header | `12:1070` | y 10, 1200×99 | Fixo; mesmo componente da homepage |
| 2 | Language toggle | `20:507` | abaixo do header, à direita, 94×41 | Global; estado atual preservado |
| 3 | Mídia de capa | `12:1176` / `12:1174` | y 170, 1280×382; imagem 656×302 | Raio 20; centralizada; padding 40 |
| 4 | Título + ênfase | `12:1071` | y 562, 1280×323 | Mesmos estilos do hero da homepage |
| 5 | Corpo do artigo | `12:1179` | y 895, 1280×418 | Largura de leitura 640 px; scroll vertical |
| 6 | Figura + legenda | `12:1184` / `12:1182` | y 1323, 1280×569; imagem 716×517 | Raio 24; legenda 12 px |
| 7 | Footer statement | `12:1185` | y 1902, 1280×20 | 32 px; mesma frase da homepage |

## 2. Medidas canônicas (1280)

- Fundo da página: `#f5f5f5` (`bg-subtle`).
- Header: idêntico ao da homepage; 1200×99, `top: 10px`, raio 16 px.
- Mídia de capa: 656×302 px, raio 20 px, `object-fit: cover`, centralizada.
- Título: 72/86.4 px, peso 700, tracking -3%, largura 1200 px, alinhado à esquerda no container.
- Ênfase: 16/22.4 px, itálico, largura 529 px.
- Corpo: 18/27.9 px (assunção para leitura), largura máxima 640 px; espaçamento entre parágrafos de 16 px; texto alinhado à esquerda, sem justificar.
- Figura: 716×517 px, raio 24 px; legenda 12/16.8 px, `#444444` sobre `#f5f5f5`.
- Padding lateral do artigo: 40 px em desktop; 16 px em mobile.
- Footer: 32/38.4 px, alinhado à esquerda.

> O texto atual do Figma sobre “comunismo” é conteúdo de exemplo e **não deve ser publicado**. O título do artigo também é o mesmo do hero e está marcado como `[COPY PENDENTE]`.

## 3. Componentes e estados

- **Header:** fixo; default, scrolled, hover/focus/active; menu mobile.
- **Mídia de capa:** loading (skeleton 656:302), erro (fallback com texto), vazio (não renderizar).
- **Prose:** texto curto/longo, links com hover/focus, listas, headings; loading e erro de conteúdo.
- **Figura:** com/sem legenda, loading, erro, múltiplas figuras.
- **Footer:** default apenas.
- **Idioma:** troca global; artigo inteiro traduzido; `lang` atualizado.

## 4. Regras de UX do nó

| Regra | Origem | Implementação |
|---|---|---|
| Header continua fixo no topo | `17:206` | Mesmo header fixo; conteúdo rola por trás |
| Conteúdo de texto com scroll vertical | `17:206` | Scroll natural da página; sem scroll interno no `<article>` |
| Nav “Sobre mim” → homepage com Push right | `17:182` | Link no header; transição de retorno |
| Wide ≥1440 mantém comportamentos | `17:449` | Mesmos componentes; apenas gutters/hero mudam |
| Idioma global persiste | `20:517` | Estado compartilhado com a homepage |

## 5. Conteúdo real vs. pendente

- **Real:** header, navegação, “Currículo”, título/ênfase herdados do hero (provisoriamente), footer.
- **Pendente:** título real do case, corpo completo, legendas, imagem de capa e figuras, metadados (cliente, ano, papel), links internos e CTA de contato.

## 6. Critérios de aceite específicos

| ID | Requisito | Verificação | Prioridade |
|---|---|---|---|
| AC-A01 | Header fixo permanece visível ao rolar todo o artigo. | Rolar 1500 px; header visível; conteúdo não coberto no foco. | Must |
| AC-A02 | Corpo tem largura máxima de 640 px e 45–75 caracteres por linha em 1280 px. | Medir `max-width` e contar caracteres em uma linha. | Must |
| AC-A03 | Mídia de capa mede 656×302 px em desktop e 100% no mobile, sem distorção. | Medir em 1280 e 320; conferir proporção. | Must |
| AC-A04 | Figura mede 716×517 px em desktop, raio 24, com legenda associada. | Medir; inspecionar `<figure>`/`<figcaption>`. | Should |
| AC-A05 | Nenhum texto de exemplo do Figma (“comunismo”, “Foto história de vitória”) é publicado. | Buscar no HTML; substituir por copy real. | Must |
| AC-A06 | “Sobre mim” retorna à homepage com Push right. | Clicar no header e verificar destino/transição. | Must |
| AC-A07 | O idioma escolhido na homepage permanece no artigo e volta com o usuário. | Alternar EN na home, abrir artigo, voltar. | Must |
