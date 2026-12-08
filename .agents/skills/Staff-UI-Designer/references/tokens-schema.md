# Esquema de design tokens

Leia quando for criar ou revisar `tokens/tokens.json` e `tokens/tokens.css`. O objetivo é ter uma fonte da verdade pequena, semântica e sincronizada com o CSS.

## Princípios

1. **Três camadas, sem atalhos.** `primitive` guarda valores brutos; `semantic` traduz papel; `component` só existe quando um componente precisa de variação que os semânticos não cobrem.
2. **Semântico descreve intenção, não aparência.** `text-primary` envelhece bem; `dark-blue-text` não.
3. **Uma decisão, um token.** Se dois tokens sempre mudam juntos, provavelmente são um só.
4. **Referência, não cópia.** Semânticos apontam para primitivos com `{primitive.grupo.token}`. O CSS resolve isso com `var()`.
5. **Nomes em inglês, kebab-case.** O código é internacional; a documentação e a UI ficam em português.

## Estrutura mínima

```json
{
  "meta": {
    "name": "produto",
    "version": "0.1.0",
    "source": { "figmaFileKey": "abc123", "nodeIds": ["1:23"] }
  },
  "primitive": {
    "color": {},
    "space": {},
    "font": {},
    "size": {},
    "radius": {},
    "shadow": {},
    "border": {},
    "duration": {},
    "easing": {}
  },
  "semantic": {
    "color": {},
    "space": {},
    "radius": {},
    "shadow": {},
    "motion": {},
    "typography": {}
  },
  "component": {}
}
```

Inclua apenas grupos usados. Não crie `primitive.color` com 60 tons se a interface usa 12.

## Grupos e convenções

### Cor

Primitivos: `gray-50…950`, `blue-50…950`, `red-50…950`, `green-50…950`, `amber-50…950`. Só os passos efetivamente usados.

Semânticos por papel:

| Token | Papel |
|---|---|
| `bg-canvas` | fundo da página |
| `bg-surface` | cards, painéis, popovers |
| `bg-subtle` | hover de linha, fundo de seção |
| `text-primary` | texto principal |
| `text-secondary` | apoio, metadados |
| `text-disabled` | desabilitado |
| `text-on-accent` | texto sobre acento |
| `border-subtle` | divisores decorativos |
| `border-strong` | limites funcionais (inputs) |
| `accent` | ação primária |
| `accent-hover` | hover da ação primária |
| `focus-ring` | anel de foco |
| `danger`, `success`, `warning`, `info` | feedback |
| `on-danger`, `on-success` | texto sobre feedback sólido |

Pares de contraste obrigatórios: `text-primary`/`bg-canvas`, `text-primary`/`bg-surface`, `text-on-accent`/`accent`, `on-danger`/`danger`. Documente os valores verificados.

### Espaçamento

Base 4 px. Primitivos `space.1 = 0.25rem` até `space.16 = 4rem`. Semânticos só quando houver intenção estável: `space.inline-sm`, `space.stack-md`, `space.section-lg`. Não crie semântico para cada uso.

### Tipografia

Primitivos: `font.sans`, `font.mono`, `font.display`; `size.100…900`; `weight.regular/medium/semibold/bold`; `leading.tight/normal/relaxed`; `tracking.tight/normal/wide`.

Semânticos de tipografia podem ser objetos compostos:

```json
"typography": {
  "body": { "fontFamily": "{primitive.font.sans}", "fontSize": "{primitive.size.300}", "fontWeight": "{primitive.weight.regular}", "lineHeight": "{primitive.leading.normal}" },
  "h1": { "fontFamily": "{primitive.font.sans}", "fontSize": "{primitive.size.800}", "fontWeight": "{primitive.weight.bold}", "lineHeight": "{primitive.leading.tight}" }
}
```

No CSS, exponha como custom properties separadas (`--text-body-size`, `--text-body-leading`) ou como classes utilitárias de tipografia; não tente serializar o objeto em uma única variável.

### Raios, sombras, bordas

`radius.none/sm/md/lg/full`; `shadow.sm/md/lg`; `border.width.thin/medium/thick`. Semânticos de sombra/elevação apenas se houver intenção nomeada (`elevation.raised`).

### Movimento

`duration.fast = 120ms`, `duration.base = 180ms`, `duration.slow = 280ms`; `easing.standard = cubic-bezier(0.2, 0, 0, 1)`, `easing.exit = ease-in`. Semânticos: `motion.enter`, `motion.exit`, `motion.hover`.

### Componente

Use com parcimônia:

```json
"component": {
  "button-primary": {
    "bg": "{semantic.color.accent}",
    "bg-hover": "{semantic.color.accent-hover}",
    "fg": "{semantic.color.text-on-accent}",
    "radius": "{semantic.radius.control}",
    "height": "{primitive.size.control-md}"
  }
}
```

Se o componente usa exatamente os mesmos semânticos de outro, não crie token de componente.

## `tokens.css`

- `:root` com primitivos e semânticos, agrupados e comentados.
- Cada semântico usa `var(--primitivo)`.
- Componentes em `:root` ou em selector de classe? Prefira `:root` para permitir override por tema/contexto; use classe apenas se o token for realmente local.
- Tema escuro em `[data-theme="dark"]`, redefinindo **semânticos**, não primitivos.
- Não duplique valores: se o CSS tem `#2563eb` fora de `--color-blue-600`, está errado.

Exemplo:

```css
:root {
  /* Primitive — color */
  --color-gray-50: #fafafa;
  --color-gray-900: #111827;
  --color-blue-600: #2563eb;
  --color-white: #ffffff;

  /* Semantic — color */
  --color-bg-canvas: var(--color-gray-50);
  --color-bg-surface: var(--color-white);
  --color-text-primary: var(--color-gray-900);
  --color-accent: var(--color-blue-600);
  --color-text-on-accent: var(--color-white);

  /* Semantic — space */
  --space-inline-sm: var(--space-2);
  --space-stack-md: var(--space-4);
}

[data-theme="dark"] {
  --color-bg-canvas: var(--color-gray-950);
  --color-bg-surface: var(--color-gray-900);
  --color-text-primary: var(--color-gray-50);
}
```

## Validação rápida

- Todo semântico referencia um primitivo existente?
- Todo primitivo é usado por pelo menos um semântico ou componente?
- O CSS cobre todos os tokens do JSON, com os mesmos nomes?
- Os pares de contraste documentados passam em 4.5:1 (texto) e 3:1 (UI)?
- O tema escuro redefine apenas semânticos?
- Nenhum token de componente duplica um semântico sem necessidade?
