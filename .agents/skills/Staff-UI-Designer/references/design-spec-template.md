# Template de spec de design

Copie o bloco abaixo para `spec/design-spec.md` e substitua os campos entre colchetes. Remova as instruções em itálico antes de entregar. A spec deve permitir que front-end e QA trabalhem sem perguntar "o que o designer quis dizer?".

---

```markdown
# [Produto / Fluxo] — Especificação de UI

**Versão:** 0.1.0  
**Status:** draft  
**Última atualização:** AAAA-MM-DD  
**Origem Figma:** [URL | nenhuma]  
**Responsável:** Staff UI Designer

## 1. Contexto e objetivos

- **Problema:** [qual dor do usuário ou do negócio esta interface resolve]
- **Objetivo de negócio:** [métrica ou resultado esperado]
- **Objetivos de experiência:** [1–3 resultados observáveis para o usuário]
- **Restrições:** [prazo, plataforma, legado, marca, acessibilidade, performance]
- **Fora de escopo neste ciclo:** [o que não será desenhado/implementado]

## 2. Público, jobs e cenários

| Persona | Contexto de uso | Job principal | Frequência | Dispositivo |
|---|---|---|---|---|
| [persona] | [onde/como acessa] | [o que tenta concluir] | [diário/semanal/raro] | [mobile/desktop] |

**Cenários críticos**

1. [cenário principal — caminho feliz]
2. [cenário secundário — usuário recorrente]
3. [cenário de exceção — erro, queda de conexão, permissão]

**Não-usuários / exclusões:** [quem não é atendido por esta versão]

## 3. Escopo e não-escopo

**Entra**

- [tela, fluxo, componente]

**Não entra**

- [item adiado, com justificativa]

**Dependências externas**

- [autenticação, API, conteúdo, asset de marca]

## 4. Arquitetura de informação e fluxos

**Mapa de telas**

```text
[Entrada] → [Tela A] → [Tela B] → [Confirmação]
                    ↘ [Erro recuperável]
```

**Navegação**

- [global, local, breadcrumb, tabs — o que existe e por quê]

**Fluxo principal (passo a passo)**

1. Usuário chega em [tela] e vê [informação principal].
2. Executa [ação]; sistema responde com [feedback].
3. Em caso de [falha], vê [mensagem] e pode [recuperação].

**Regras de negócio visíveis na UI**

- [validação, limite, ordenação, permissão]

## 5. Layout, grid e responsividade

**Grid e container**

| Faixa | Largura | Colunas | Gutter | Margem | Container máx. |
|---|---|---|---|---|---|
| Compacta | 320–767 px | 4 | 16 px | 16 px | livre |
| Média | 768–1023 px | 8 | 24 px | 24 px | 960 px |
| Ampla | 1024–1439 px | 12 | 24 px | 32 px | 1120 px |
| Extra | ≥1440 px | 12 | 32 px | 48 px | 1280 px |

**Escala de espaçamento:** [4/8 px base — liste os passos usados]

**Comportamento por faixa**

- **Compacta:** [o que empilha, o que some, o que vira menu]
- **Média:** [mudanças]
- **Ampla:** [mudanças]

**Prioridade de conteúdo em telas pequenas:** [ordem do que é essencial]

**Regras de reflow:** sem rolagem horizontal em 320 px; tabelas viram [cards/scroll contido]; imagens com `max-width: 100%`.

## 6. Tipografia e hierarquia

**Famílias**

- Display: [família, fallback, uso]
- Texto: [família, fallback, uso]
- Mono: [família, fallback, uso]

**Escala**

| Token | Tamanho / linha | Peso | Uso |
|---|---|---|---|
| `text-display` | 40/48 px | 700 | [título de campanha] |
| `text-h1` | 32/40 px | 700 | [título de página] |
| `text-h2` | 24/32 px | 600 | [seção] |
| `text-body` | 16/24 px | 400 | [texto corrente] |
| `text-small` | 14/20 px | 400 | [apoio, labels] |

**Regras:** um `h1` por página; não pular níveis; máximo de [N] pesos; comprimento de linha entre 45 e 75 caracteres; texto nunca abaixo de 14 px para conteúdo e 16 px para corpo principal em mobile.

## 7. Cor, superfícies e elevação

**Papéis semânticos**

| Token | Uso | Contraste mínimo |
|---|---|---|
| `bg-canvas` | fundo da página | — |
| `bg-surface` | cards, painéis | — |
| `text-primary` | texto principal | 4.5:1 sobre canvas/surface |
| `text-secondary` | apoio | 4.5:1 |
| `border-subtle` | divisores | 3:1 quando funcional |
| `accent` | ação primária | 4.5:1 com `on-accent` |
| `danger` / `success` / `warning` | feedback | 4.5:1 com texto |

**Tema:** [claro apenas | claro e escuro — regras de troca]

**Elevação**

| Token | Sombra | Uso |
|---|---|---|
| `shadow-sm` | [valor] | cards em repouso |
| `shadow-md` | [valor] | popovers |
| `shadow-lg` | [valor] | modais |

**Regras:** cor nunca é o único indicador; não usar mais de [N] cores de acento por tela; superfícies não competem com o conteúdo.

## 8. Componentes e estados

Repita o bloco para cada componente.

### [Nome do componente]

- **Objetivo:** [o que resolve]
- **Anatomia:** [container → ícone → label → helper]
- **Variantes:** [primary/secondary/ghost; sm/md/lg; densidade]
- **Estados:** default, hover, focus-visible, active, disabled, loading, [erro]
- **Conteúdo extremo:** [limite de caracteres, truncamento, quebra de linha, número grande]
- **Responsivo:** [o que muda por faixa]
- **Semântica:** [`<elemento>` + atributos; ARIA só se necessário]
- **Teclado:** [Tab, Enter, Space, Esc, setas]
- **Tokens:** [lista de tokens]
- **Não fazer:** [anti-padrões específicos]

**Especificação visual**

| Propriedade | Default | Hover | Focus | Disabled |
|---|---|---|---|---|
| Fundo | `...` | `...` | `...` | `...` |
| Texto | `...` | `...` | `...` | `...` |
| Borda | `...` | `...` | `...` | `...` |
| Altura | `...` | — | — | — |

## 9. Conteúdo e microcopy

**Tom de voz:** [direto, próximo, técnico — com exemplo de certo/errado]

| Contexto | Texto | Observação |
|---|---|---|
| Título da página | [texto real] | — |
| CTA primário | [verbo + resultado] | — |
| Campo | [label] | — |
| Ajuda | [texto] | — |
| Erro de validação | [o que aconteceu + como resolver] | associado ao campo |
| Estado vazio | [o que é + próxima ação] | — |
| Confirmação | [resultado + próximo passo] | — |

**Regras:** sentence case; sem ponto final em labels e botões; erros sem culpar o usuário; CTAs com verbo específico ("Salvar alterações", não "Enviar").

## 10. Acessibilidade

- **Nível alvo:** WCAG 2.2 AA.
- **Contraste:** [tabela ou confirmação dos pares críticos]
- **Teclado:** [ordem de foco, armadilhas, atalhos]
- **Leitor de tela:** [landmarks, nomes acessíveis, anúncios dinâmicos]
- **Alvos de toque:** mínimo 24×24 px.
- **Reflow/zoom:** 320 px e 200% sem perda de conteúdo.
- **Movimento:** `prefers-reduced-motion` [regra].
- **Formulários:** labels persistentes, erros associados, `autocomplete` quando aplicável.
- **Exceções justificadas:** [se houver]

## 11. Movimento e interação

| Interação | Duração | Easing | Propriedade | Reduced motion |
|---|---|---|---|---|
| Entrada de modal | 160 ms | ease-out | opacity + transform | fade imediato |
| Hover de card | 120 ms | ease-out | sombra | sem animação |
| Troca de aba | 0 ms | — | conteúdo | — |

**Regras:** movimento comunica causa e efeito; nada pisca mais de 3 vezes por segundo; animação nunca bloqueia interação.

## 12. Estados de sistema

| Estado | Quando ocorre | UI | Ação do usuário | Acessibilidade |
|---|---|---|---|---|
| Loading | [requisição > 300 ms] | [skeleton/spinner] | — | `aria-busy`, anúncio |
| Vazio | [sem dados] | [mensagem + CTA] | [criar/importar] | texto legível |
| Erro | [falha] | [mensagem + retry] | [tentar novamente] | `role="alert"` |
| Sem permissão | [401/403] | [explicação] | [pedir acesso] | foco no título |
| Offline | [sem rede] | [banner persistente] | [reconectar] | não depender de cor |
| Sucesso | [ação concluída] | [confirmação] | [próximo passo] | anúncio educado |

## 13. Mapeamento HTML/CSS

Para cada componente:

```html
<!-- [Componente] -->
<button type="button" class="btn btn--primary">
  [Label]
</button>
```

```css
.btn--primary {
  background: var(--color-accent);
  color: var(--color-on-accent);
  min-height: 44px;
  border-radius: var(--radius-md);
}
.btn--primary:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}
```

**Regras:** elemento nativo primeiro; classes semânticas; custom properties dos tokens; nenhum estilo dependente de posição no DOM; foco visível obrigatório.

## 14. Critérios de aceite (QA)

| ID | Requisito | Verificação | Prioridade |
|---|---|---|---|
| AC-001 | [comportamento esperado] | [como verificar — teclado, viewport, leitor de tela, valor] | Must |
| AC-002 | [...] | [...] | Should |

**Matriz mínima de verificação**

- Viewports: 320, 768, 1024, 1440 px.
- Navegadores: [lista].
- Teclado: percurso completo sem rato.
- Zoom: 200%.
- Conteúdo: texto curto, longo, vazio e erro.

## 15. Decisões, suposições e riscos

**Decisões**

| # | Decisão | Alternativas descartadas | Motivo |
|---|---|---|---|
| D-01 | [...] | [...] | [...] |

**Suposições** (o que foi assumido sem confirmação)

- [suposição + impacto se estiver errada]

**Riscos**

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| [...] | [baixa/média/alta] | [baixo/médio/alto] | [...] |

**Questões abertas**

- [pergunta] — dono: [pessoa/time] — bloqueia: [sim/não]

## 16. Anexos e referências

- Figma: [URL]
- Tokens: `tokens/tokens.json`, `tokens/tokens.css`
- Pesquisa / analytics: [links]
- Marca: [links]
- Referências visuais: [links com o porquê]
```
