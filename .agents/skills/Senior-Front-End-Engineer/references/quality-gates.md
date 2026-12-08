# Quality gates antes do handoff

Leia e execute integralmente antes de declarar um build concluído. O QA fará uma auditoria independente; estes gates evitam que ele encontre o óbvio.

## 1. Auditoria automática

```bash
node .agents/skills/Senior-Front-End-Engineer/scripts/audit_build.mjs --delivery "<entrega>"
```

Interprete o resultado:

- **Falha** — corrija antes de continuar. Não entregue com falha conhecida.
- **Aviso** — avalie. Tokens não usados podem ser legítimos; módulo ES, caminho externo e `onclick` inline nunca são.
- **Passe** — prossiga para os gates manuais.

## 2. Abertura direta

- [ ] Abrir `index.html` com duplo clique (`file://`), sem servidor.
- [ ] Abrir `artigo.html` pelo mesmo método.
- [ ] Console sem erro 404, CORS, JS ou CSS.
- [ ] Fontes, imagens e ícones carregam.
- [ ] Navegação entre páginas funciona por caminhos relativos.
- [ ] Funciona também em uma subpasta simulando GitHub Pages (ex.: `repo/index.html`).

## 3. Responsividade

Teste em 320, 768, 1024 e 1440 px:

- [ ] Sem rolagem horizontal em nenhuma faixa.
- [ ] Nenhum texto cortado ou sobreposto.
- [ ] Imagens proporcionais.
- [ ] Tabela/conteúdo largo tem estratégia (scroll contido ou cards).
- [ ] Menu mobile abre, fecha e é operável por teclado.
- [ ] CTA principal visível sem caça ao tesouro.

## 4. Teclado e foco

- [ ] Tab percorre a página em ordem lógica.
- [ ] Skip link aparece ao receber foco e move para `#main`.
- [ ] Todo elemento interativo é alcançável.
- [ ] Foco visível em links, botões, campos, cards clicáveis e itens de menu.
- [ ] Modal prende o foco, fecha com Esc e devolve o foco ao gatilho.
- [ ] Accordion/tabs operam com Enter, Espaço e setas quando aplicável.
- [ ] Nenhuma armadilha de foco.

## 5. Formulários

- [ ] Todo campo tem label persistente.
- [ ] Envio vazio mostra erro e move o foco para o primeiro campo inválido.
- [ ] Erro é anunciado e associado (`aria-describedby`, `aria-invalid`).
- [ ] `autocomplete` correto.
- [ ] Teclado mobile adequado (`type`, `inputmode`).
- [ ] Sucesso e erro têm feedback visível e não dependem só de cor.

## 6. Conteúdo e estados

- [ ] Copy real da spec; `[COPY PENDENTE]` apenas onde registrado.
- [ ] Nenhum lorem ipsum.
- [ ] Loading, vazio, erro e sucesso implementados quando previstos.
- [ ] Texto longo não quebra layout.
- [ ] Links têm destino real; nenhum `href="#"`.
- [ ] Imagens com `alt`; decorativas com `alt=""`.

## 7. Acessibilidade

- [ ] `lang="pt-BR"` e `title` descritivo.
- [ ] Um `h1`; headings em ordem.
- [ ] Landmarks `header`, `nav`, `main`, `footer`.
- [ ] Contraste dos pares críticos confere com os tokens (4.5:1 texto, 3:1 UI).
- [ ] Alvos de toque ≥24×24 px.
- [ ] Zoom de 200% sem perda de conteúdo.
- [ ] `prefers-reduced-motion` desliga animações.
- [ ] Ícones decorativos com `aria-hidden`; controles com ícone têm nome acessível.

## 8. Tokens e código

- [ ] `styles/tokens.css` é idêntico à entrega.
- [ ] Nenhum valor de cor, fonte, espaçamento, raio, sombra ou duração hardcoded.
- [ ] Nenhum `var(--token)` órfão.
- [ ] Nenhuma dependência externa (CDN, Google Fonts, ícone remoto).
- [ ] Nenhum caminho absoluto.
- [ ] `scripts/main.js` clássico com `defer`; sem `type="module"`.
- [ ] Sem `onclick` inline, `innerHTML` com dado de usuário ou global vazando.
- [ ] CSS organizado por responsabilidade, sem regra de página em `components.css`.

## 9. Performance básica

- [ ] Imagens com dimensões e `loading="lazy"` fora do hero.
- [ ] Nenhum vídeo/iframe pesado sem necessidade.
- [ ] JS pequeno e sem biblioteca.
- [ ] Nenhuma animação de layout caro (`width`, `height`, `top`, `left` contínuos).
- [ ] Sem request bloqueante desnecessário.

## 10. Quando parar

Pare e reporte em vez de improvisar quando:

- o token necessário não existe em `tokens.css`;
- a spec não define comportamento essencial (modal, validação, navegação);
- o artefato local está ausente ou ilegível;
- há conflito entre spec raiz e spec do nó;
- um asset obrigatório não existe;
- a auditoria falha por algo que exigiria mudar a spec.

Nunca "resolva" criando um token novo no site, copiando valor do Figma ou adivinhando. Registre a lacuna, implemente o que não está bloqueado e entregue o restante com o bloqueio explícito.

## Template de handoff

O relatório abaixo deve ser gravado em `Senior-Front-End-Engineer=deliveries/<file-slug>--<fileKey>/builds/<timestamp>--<page-slug>.md`, com `latest.md` e `manifest.json` atualizados. Use `scripts/record_handoff.mjs` para garantir o caminho e o índice. Nunca copie o site para essa pasta.

```markdown
## Build: <tela> — <arquivo>

**Entrega:** Staff-UI-Designer=deliveries/<pasta>
**Nó:** <node-slug>
**Página:** index.html
**Relatório arquivado em:** Senior-Front-End-Engineer=deliveries/<pasta>/builds/<timestamp>--<page-slug>.md

### Arquivos

| Arquivo | Ação | O que mudou |
|---|---|---|
| index.html | criado | estrutura da home |
| styles/tokens.css | criado | cópia fiel da entrega |
| ... | ... | ... |

### Cobertura

- Seções da spec atendidas: ...
- Critérios: AC-001 ✅, AC-002 ✅, AC-003 ⏳ (motivo)
- Fora de escopo: ...

### Tokens

- `styles/tokens.css` sincronizado com a entrega.
- Tokens ausentes: ...
- Tokens não usados relevantes: ...

### Decisões e lacunas

- ...

### Autoverificação

- `audit_build.mjs`: passou (N avisos)
- Teclado: ok
- 320/768/1024/1440: ok
- `file://`: ok

**Próximo passo:** acionar a skill `DesignQA&Audit-Reviewer` antes do teste final. Esta entrega não está aprovada até o parecer do QA.
```
