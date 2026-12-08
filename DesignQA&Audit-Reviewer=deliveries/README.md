# Histórico de auditorias — Design QA & Audit Reviewer

Cada auditoria é arquivada aqui, separada pela entrega do Staff UI Designer. O histórico é evidência do gate: nunca é sobrescrito e nunca substitui o parecer humano.

## Convenção

```text
DesignQA&Audit-Reviewer=deliveries/
└── <file-slug>--<fileKey>/
    ├── manifest.json
    ├── latest.md
    ├── latest.json
    └── audits/
        ├── <timestamp>--aprovado.md
        ├── <timestamp>--aprovado.json
        ├── <timestamp>--reprovado.md
        └── <timestamp>--reprovado.json
```

- **`<file-slug>--<fileKey>`**: mesma pasta da entrega em `Staff-UI-Designer=deliveries/`.
- **`audits/`**: histórico append-only, um par Markdown/JSON por auditoria.
- **`latest.md` / `latest.json`**: último resultado.
- **`manifest.json`**: índice com veredito, contagens e caminhos.
- **Sem Figma**: `sem-figma--<project-slug>`.

## Como gerar

Primeiro, passagem mecânica sem arquivar:

```bash
node .agents/skills/DesignQA&Audit-Reviewer/scripts/audit_qa.mjs \
  --delivery "Staff-UI-Designer=deliveries/<pasta>" --no-save
```

Depois da revisão manual:

```bash
# sem achados manuais
node .agents/skills/DesignQA&Audit-Reviewer/scripts/audit_qa.mjs \
  --delivery "Staff-UI-Designer=deliveries/<pasta>" --manual-confirmed

# com achados manuais em um JSON temporário
node .agents/skills/DesignQA&Audit-Reviewer/scripts/audit_qa.mjs \
  --delivery "Staff-UI-Designer=deliveries/<pasta>" \
  --manual-findings "<achados-manuais.json>"
```

Sem `--manual-confirmed` e sem achados mecânicos, o script não emite aprovação nem arquiva parecer final: ele indica revisão manual pendente.

## Regras

1. O relatório final é salvo com ou sem achados.
2. Nenhuma auditoria anterior é sobrescrita; o timestamp garante ordem.
3. O QA nunca escreve em `Staff-UI-Designer=deliveries/` nem altera código.
4. Aprovação de correção continua sendo decisão humana.
5. O commit não é executado pela skill; a mensagem é apenas sugerida.

## Entregas auditadas

| Pasta | Projeto | Última auditoria | Veredito | Achados |
|---|---|---|---|---|
| — | — | — | — | — |
