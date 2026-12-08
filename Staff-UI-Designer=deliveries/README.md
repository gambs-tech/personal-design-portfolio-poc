# Entregas do Staff UI Designer

Raiz de entregas do pipeline de produto. Cada arquivo Figma gera uma pasta própria; a separação por `fileKey` evita misturar versões e permite que design, front-end e QA trabalhem sobre a mesma fonte.

## Convenção

```
<file-slug>--<fileKey>/
├── delivery.json
├── README.md
├── spec/design-spec.md
├── tokens/tokens.json
├── tokens/tokens.css
└── nodes/<node-slug>/design-spec.md
```

- `file-slug`: nome legível em kebab-case, sem acentos.
- `fileKey`: chave exata da URL do Figma.
- Sem Figma: `sem-figma--<project-slug>/`.
- Versões não sobrescrevem; incremente `version` em `delivery.json`.

## Entregas existentes

| Pasta | Projeto | Origem | Versão | Status |
|---|---|---|---|---|
| — | — | — | — | — |

## Como criar uma entrega

```bash
node ../.agents/skills/Staff-UI-Designer/scripts/init_delivery.mjs \
  --figma "https://www.figma.com/design/<fileKey>/<arquivo>?node-id=<node>" \
  --title "<nome do produto>"
```

Valide antes de encerrar:

```bash
node ../.agents/skills/Staff-UI-Designer/scripts/validate_delivery.mjs "<pasta-da-entrega>"
```

Os caminhos acima são relativos a esta pasta quando executados a partir dela. A skill pressupõe a raiz do projeto.
