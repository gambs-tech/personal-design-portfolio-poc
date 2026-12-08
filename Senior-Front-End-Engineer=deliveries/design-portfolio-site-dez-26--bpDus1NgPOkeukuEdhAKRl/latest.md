# Ajuste: Artigo — assets reais e alinhamento do título

**Entrega:** `Staff-UI-Designer=deliveries/design-portfolio-site-dez-26--bpDus1NgPOkeukuEdhAKRl`  
**Nó:** `node-12-1061-article-projeto-orquestracao`  
**Página:** `artigo.html`  
**Status:** awaiting-qa

## Alterações

| Arquivo | Ação | O que mudou |
|---|---|---|
| `artigo.html` | alterado | Capa e figura agora usam `./assets/images/assets-for-poc/`; alt e legenda atualizados |
| `styles/layout.css` | alterado | Cabeçalho do artigo passou a usar a mesma largura/centralização do header; título e descrição alinhados em monitores maiores |
| `scripts/main.js` | alterado | Alt/caption do artigo traduzidos para as novas imagens |

## Mapeamento de assets

- Capa: `ifood-illustration.png` (656×302)
- Figura: `russian-article.png` (716×517)

Todos os arquivos estão em minúsculas e carregam via `file://`.

## Verificação

- Cabeçalho do artigo ↔ header conferido em 320, 768, 1024, 1280, 1440 e 1920 px: bordas esquerda/direita idênticas.
- Título e descrição alinhados à esquerda do container do header em todas as faixas.
- Sem rolagem horizontal em 320–1920 px.
- Imagens com `naturalWidth` correto; fallbacks visíveis: 0.
- Console/rede sem erros.
- `audit_build.mjs`: **PASSOU** (1 aviso de draft, 1 info de tokens não usados).

**Próximo passo:** acionar `DesignQA&Audit-Reviewer` antes do teste final. A entrega não está aprovada até o parecer do QA.
