# Canvas AI-PoC — visão geral do arquivo

**Arquivo:** bpDus1NgPOkeukuEdhAKRl  
**Nó:** `0:1` · **Nome no Figma:** `AI-PoC`  
**Spec raiz:** `spec/design-spec.md`

## 1. Mapa do canvas

| Ordem | Elemento | Nó | Dimensão | Papel na V0 |
|---|---|---|---|---|
| 1 | Homepage 1280 | `8:573` | 1280×1201 | Tela principal — escopo completo |
| 2 | Artigo “Projeto de Orquestração” 1280 | `12:1061` | 1280×1982 | Template de case — escopo completo |
| 3 | Homepage wide 1440 | `17:332` | 1440×1024 | Variação de breakpoint ≥1440 |
| 4 | Language toggle | `19:477` | 134×142 | Componente local com variantes BR-on/EN-on |
| 5 | Notebox / pointerNote (master) | `17:99` | 375×228 | Componente de anotação |
| 6 | Noteboxes instanciados | `17:154`, `17:206`, `20:517`, `17:449`, `17:182` | 375×228 cada | Regras de UX por elemento |
| 7 | Pointers | `17:140`, `17:196`, `17:443`, `20:511`, `17:134`, `17:168` | variados | Conectam notas aos elementos |

## 2. Inventário de noteboxes

| Nota | Header | Regra | Elemento apontado |
|---|---|---|---|
| `17:99` | Header | Fixo no topo; rolagem passa por trás; centralizado com padding lateral | Header |
| `17:154` | Button (Card) | Abre o artigo de Orquestração com Push left; qualquer área do card também navega | Card 1 / botão |
| `17:206` | Conteúdo do artigo | Header fixo; corpo do texto com scroll vertical | Artigo |
| `20:517` | Language-toggle | Alterna PT-BR/EN-US em todas as páginas; padrão PT-BR; persistente | Toggle de idioma |
| `17:449` | Responsividade wide-desktop | ≥1440×1024: centralizado, hero com padding 130; comportamentos iguais | Homepage 1440 |
| `17:182` | Navigation Pill (Sobre Mim) | Vai para a homepage com Push right | Nav “Sobre mim” |

## 3. Decisões de escopo do canvas

- A V0 usa `8:573` como referência canônica de layout; `17:332` documenta apenas a variação wide.
- O artigo `12:1061` é o template de case; o conteúdo é placeholder.
- As notas `17:99` e `17:182` valem para homepage e artigo, pois o header é o mesmo componente.
- Não há frames de mobile no canvas; a responsividade abaixo de 1280 é inferida e declarada como suposição na spec raiz.

## 4. Critérios de aceite do canvas

| ID | Requisito | Verificação | Prioridade |
|---|---|---|---|
| AC-C01 | Toda regra de notebox listada acima está refletida na spec raiz e na spec do nó correspondente. | Cruzar a tabela com as seções 4 e 8 da spec raiz. | Must |
| AC-C02 | Nenhum texto genérico de notebox (“Name”, “Note:”, “Header”) é usado como copy de interface. | Buscar no HTML final. | Must |
| AC-C03 | A V0 não implementa telas que não existem no canvas sem decisão explícita. | Conferir escopo da seção 3 da spec raiz. | Should |
