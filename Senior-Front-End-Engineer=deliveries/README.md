# Histórico de builds — Senior Front-End Engineer

O site publicado continua na raiz do projeto (`index.html`, `artigo.html`, `styles/`, `scripts/`, `assets/`) para funcionar via `file://` e no GitHub Pages. Esta pasta guarda apenas o **relatório de handoff e o manifesto** de cada build, sem duplicar código.

## Convenção

```text
Senior-Front-End-Engineer=deliveries/
└── <file-slug>--<fileKey>/
    ├── manifest.json
    ├── latest.md
    └── builds/
        └── <timestamp>--<page-slug>.md
```

- **`<file-slug>--<fileKey>`**: mesma pasta da entrega em `Staff-UI-Designer=deliveries/`.
- **`builds/`**: um relatório por build ou ajuste de tela.
- **`latest.md`**: último handoff.
- **`manifest.json`**: índice com página, nó, arquivos tocados, cobertura e status `awaiting-qa`.
- **Sem Figma**: `sem-figma--<project-slug>`.

## O que entra no relatório

1. Entrega, `fileKey`, nó e página.
2. Tabela de arquivos criados/alterados e o que mudou em cada um.
3. Seções da spec e `AC-###` cobertos; o que ficou de fora.
4. Tokens sincronizados, ausentes e não usados relevantes.
5. Decisões, suposições e `[COPY PENDENTE]`.
6. Resultado do `audit_build.mjs` e dos gates manuais.
7. Próximo passo: acionar `DesignQA&Audit-Reviewer`.

## Como registrar

Com um relatório final em Markdown:

```bash
node .agents/skills/Senior-Front-End-Engineer/scripts/record_handoff.mjs \
  --delivery "Staff-UI-Designer=deliveries/<pasta>" \
  --page "index.html" \
  --node "<node-slug>" \
  --report "<relatorio.md>"
```

Sem `--report`, o script gera um esqueleto no caminho correto para ser preenchido.

## Regras

1. O relatório é gravado **antes** de responder ao usuário.
2. O site não é copiado para cá; a fonte executável continua na raiz.
3. Nenhum build anterior é sobrescrito; o timestamp garante o histórico.
4. O Senior não corrige após o QA sem aprovação humana explícita.
5. O Senior não executa commit; a mensagem é sugerida pelo QA após aprovação.

## Builds registrados

| Pasta | Página | Data | Status | Relatório |
|---|---|---|---|---|
| — | — | — | — | — |
