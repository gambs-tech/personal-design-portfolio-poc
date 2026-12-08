# Template do relatório de auditoria

Use esta estrutura sem encurtar os achados. O relatório é a evidência do gate; se ele não permite ao humano decidir, está incompleto.

## Estrutura

```markdown
# Auditoria de Build — <Projeto / Tela>

**Data:** AAAA-MM-DD  
**Entrega:** `Staff-UI-Designer=deliveries/<pasta>`  
**Versão da entrega:** x.y.z  
**Status da entrega:** draft | review | approved  
**Figma:** `<fileKey>` · nós `<id>` (usado apenas como referência registrada; sem chamada ao MCP)  
**Build auditado:** `index.html`, `artigo.html`, `styles/**`, `scripts/**`, `assets/**`  
**Modo:** somente leitura sobre código · **Figma:** não chamado  
**Relatório arquivado em:** `DesignQA&Audit-Reviewer=deliveries/<pasta>/audits/<timestamp>--<status>.md`

**Veredito:** APROVADO PARA TESTE LOCAL | REPROVADO — AGUARDANDO REVISÃO HUMANA

## Resumo

| Severidade | Quantidade |
|---|---|
| Crítico | X |
| Médio | Y |
| Baixo | Z |
| **Total** | **N** |

<Uma frase objetiva: o que impede ou permite a liberação.>

## Achados

### Crítico

1. **[CR-01] <título curto e específico>**
   - **Arquivo:** `styles/components.css:42`
   - **Evidência:** `<trecho exato ou descrição verificável>`
   - **Impacto:** <o que quebra para o usuário, o contrato ou a publicação>
   - **Correção sugerida:** <ação concreta; não aplicar>
   - **Verificação após correção:** <como confirmar>

### Médio

2. **[ME-01] <título>**
   - **Arquivo:** `index.html:87`
   - **Evidência:** ...
   - **Impacto:** ...
   - **Correção sugerida:** ...
   - **Verificação após correção:** ...

### Baixo

3. **[LO-01] <título>**
   - **Arquivo:** `scripts/main.js:15`
   - **Evidência:** ...
   - **Impacto:** ...
   - **Correção sugerida:** ...
   - **Verificação após correção:** ...

## Observações (não são achados)

- <token definido e não usado, link externo de conteúdo, decisão estética amparada pela spec>
- <o que não foi possível verificar sem navegador/leitor de tela>

## Fidelidade à spec

| Dimensão | Status | Evidência |
|---|---|---|
| Tokens e valores visuais | OK / Achado | ... |
| Componentes e variantes | OK / Achado | ... |
| Estados | OK / Achado | ... |
| Seções e conteúdo | OK / Achado | ... |
| Responsividade desktop/mobile | OK / Achado | ... |
| Critérios de aceite | OK / Achado | ... |

**Critérios verificados:** AC-001 ✅, AC-002 ✅, AC-003 ❌ (ver ME-02), AC-004 ⚠️ não verificável sem navegador.

## Cobertura executada

| Verificação | Resultado |
|---|---|
| `audit_qa.mjs` | passou / N falhas |
| Tokens sincronizados | sim / não |
| Caminhos `file://` e GitHub Pages | ok / falha |
| Links internos | ok / falha |
| Semântica e um `h1` | ok / falha |
| `alt` e `onclick` inline | ok / falha |
| Foco e contraste | ok / falha / parcial |
| Responsividade 320–1440 | verificada / não verificável |

## Gate Human-in-the-Loop

<Se houver achados:>

Encontrei **N achados** (X críticos, Y médios, Z baixos). Nenhum arquivo de código foi alterado.

Relatório arquivado em: `DesignQA&Audit-Reviewer=deliveries/<pasta>/audits/<timestamp>--reprovado.md`

Revise os itens numerados e responda:
1. Quais ajustes devem seguir para correção?
2. Algum item deve ser aceito como risco consciente? Qual e por quê?

A skill `Senior-Front-End-Engineer` **não foi acionada** e só deve ser após aprovação explícita. Depois da correção, esta auditoria deve ser executada novamente antes do teste final.

<Se não houver achados:>

**Veredito: APROVADO PARA TESTE LOCAL**

Relatório arquivado em: `DesignQA&Audit-Reviewer=deliveries/<pasta>/latest.md`

1. Abra `index.html` via `file://` e navegue pelas páginas.
2. Teste 320, 768, 1024 e 1440 px, teclado e zoom de 200%.
3. Confirme visualmente antes de commitar.

**Mensagem de commit sugerida** (execute manualmente):

```text
test: valida <tela> contra spec e tokens

- build abre via file:// e caminhos relativos conferem
- tokens sincronizados com a entrega <fileKey>
- semântica, foco e links internos verificados
```
```

## Regras de redação

- Um achado por item. Não agrupe "vários hardcodes" em um único item se as correções forem diferentes; agrupe apenas quando a correção for a mesma e o arquivo idêntico.
- Título descreve o defeito, não a correção: "Cor hardcoded no botão primário", não "Trocar cor".
- Evidência sempre com caminho e linha. Se a linha mudar após uma correção, a próxima auditoria recalcula.
- Impacto em termos de usuário, contrato ou publicação. "Fica feio" não é impacto.
- Correção sugerida aponta o token, elemento ou padrão correto, sem escrever o patch completo.
- Observação não bloqueia; achado bloqueia. Na dúvida entre os dois, classifique como achado Baixo e deixe o humano decidir.
- Nunca inclua elogios genéricos ou nota de "design 8/10". O veredito é binário.
- Se um item não pôde ser verificado (ex.: contraste real em tela, leitor de tela), diga isso explicitamente; não presuma aprovação.

## Definições de veredito

| Veredito | Condição | Ação |
|---|---|---|
| **APROVADO PARA TESTE LOCAL** | Zero achados Críticos, Médios ou Baixos | Liberar teste local e sugerir commit; não commitar |
| **REPROVADO — AGUARDANDO REVISÃO HUMANA** | Um ou mais achados de qualquer severidade | Parar, listar, pedir aprovação; não corrigir, não acionar Senior FE |

Não existe "aprovado com ressalvas". Se há ressalva registrada como achado, o veredito é reprovado.

## Exemplo de achado bem escrito

```markdown
1. **[CR-02] Token de espaçamento inexistente no hero**
   - **Arquivo:** `styles/pages/home.css:18`
   - **Evidência:** `padding-block: var(--space-10);` e `--space-10` não existe em `tokens/tokens.css`.
   - **Impacto:** o navegador ignora a declaração; o hero perde o respiro vertical previsto na spec.
   - **Correção sugerida:** usar o token de espaçamento vertical definido na spec (`--space-12` ou equivalente) e confirmar no arquivo de tokens.
   - **Verificação após correção:** `audit_qa.mjs` sem "variável não definida" e hero com espaçamento em 320/1440 px.
```

## Exemplo de observação

```markdown
- `--color-info` está definido na entrega e não é usado nesta página. Não é achado: o token pode pertencer a outro componente do sistema.
```
