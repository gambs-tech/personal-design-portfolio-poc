# Checklist de auditoria

Percorra na ordem. Marque **OK**, **Achado** ou **Não verificável**, sempre com evidência. Não pule etapas por parecerem óbvias.

## 0. Escopo e integridade da entrega

- [ ] A entrega informada existe e tem `delivery.json`, `spec/design-spec.md` e `tokens/tokens.css`.
- [ ] O `fileKey` do manifesto corresponde à pasta.
- [ ] O `status` é conhecido (`draft`, `review`, `approved`, `deprecated`); draft gera observação.
- [ ] Existe spec do nó auditado em `nodes/<node-slug>/design-spec.md`, quando a tela tem nó.
- [ ] O build auditado é o da raiz do projeto, não uma cópia antiga.
- [ ] Nenhum arquivo fora do escopo foi lido.

## 1. Tokens e valores visuais

Categorias e nomes variam por design system. Não procure nomes fixos: verifique se **cada valor visual do build** resolve para um token definido na entrega.

- [ ] `styles/tokens.css` é idêntico a `tokens/tokens.css` (comparação de conteúdo).
- [ ] Nenhuma cor literal (`#hex`, `rgb()`, `hsl()`, nome de cor) fora de `tokens.css`.
- [ ] Nenhuma família, tamanho, peso ou altura de linha hardcoded fora de `tokens.css`.
- [ ] Nenhum espaçamento, gap, raio, sombra ou duração hardcoded fora de `tokens.css`.
- [ ] Todo `var(--token)` usado existe na entrega.
- [ ] Nenhum token novo foi inventado no site.
- [ ] Tokens definidos e não usados estão listados como observação, não como falha automática.
- [ ] Os componentes usam os tokens semânticos previstos na spec, não apenas primitivos aleatórios.

## 2. Fidelidade à spec

Abra a spec raiz e a do nó lado a lado com o build.

### Seções e conteúdo

- [ ] A ordem das seções corresponde à arquitetura de informação.
- [ ] A hierarquia de headings reflete a hierarquia visual.
- [ ] Títulos, subtítulos, CTAs, labels e mensagens usam a copy da spec.
- [ ] Nenhum lorem ipsum ou `[COPY PENDENTE]` não registrado.
- [ ] Nenhuma seção obrigatória ausente; nenhuma seção inventada sem justificativa.
- [ ] Links e CTAs levam ao destino previsto.

### Componentes e variantes

- [ ] Todos os componentes da seção 8 existem.
- [ ] Anatomia e ordem interna batem (ícone, label, helper, ação).
- [ ] Variantes de tamanho/ênfase/densidade estão implementadas quando previstas.
- [ ] Componentes compartilhados são consistentes entre páginas.
- [ ] Nenhum componente foi substituído por um padrão diferente sem registro.

### Estados

- [ ] Hover, focus-visible, active e disabled nos interativos.
- [ ] Loading, vazio, erro, sucesso e sem permissão quando previstos.
- [ ] Erros de formulário visíveis, específicos e associados ao campo.
- [ ] Conteúdo extremo: texto longo, número grande, lista vazia, imagem ausente.
- [ ] Estados não dependem só de cor.

### Critérios de aceite

- [ ] Cada `AC-###` aplicável foi verificado e tem evidência.
- [ ] Critérios `Must` sem verificação possível foram marcados como não verificáveis, não como aprovados.
- [ ] Nenhum critério foi reinterpretado para "passar".

## 3. Responsividade desktop/mobile

- [ ] Os breakpoints do CSS correspondem aos da spec (ou a decisão registrada).
- [ ] Em 320 px: sem rolagem horizontal, conteúdo essencial visível, menu operável.
- [ ] Em 768 px: grid intermediário conforme spec.
- [ ] Em 1024 e 1440 px: container, colunas e espaçamentos previstos.
- [ ] O que deve empilhar empilha; o que deve sumir/virar menu está documentado.
- [ ] Imagens e mídias se adaptam sem distorção.
- [ ] Tabelas largas têm scroll contido ou conversão prevista.
- [ ] Nenhum texto cortado, sobreposto ou com largura fixa quebrando o layout.

## 4. Execução local e GitHub Pages

- [ ] `index.html` abre via `file://` sem servidor.
- [ ] Fontes, imagens, ícones, CSS e JS carregam.
- [ ] Console sem 404, CORS ou erro de JS.
- [ ] Todos os caminhos locais usam `./`.
- [ ] Nenhum caminho inicia com `/`.
- [ ] Nenhum `file:///`, `C:\` ou caminho de máquina.
- [ ] Nenhum `type="module"`, `import` ou `export` em script clássico.
- [ ] Nenhum `fetch()` de recurso local.
- [ ] Links entre `index.html` e `artigo.html` (e demais páginas) resolvem.
- [ ] Nomes de arquivo em minúsculas (GitHub Pages diferencia maiúsculas).
- [ ] Nenhuma dependência externa em `src`/`link` (CDN, fonte, ícone).
- [ ] Funciona em subpasta, simulando `usuario.github.io/repo/`.

## 5. Acessibilidade e semântica

- [ ] `<!doctype html>` e `<html lang="pt-BR">`.
- [ ] `meta viewport` presente.
- [ ] `title` descritivo e único por página.
- [ ] Exatamente um `h1` por página.
- [ ] Headings em ordem, sem saltos.
- [ ] Landmarks: `header`, `nav`, `main`, `footer` quando aplicável.
- [ ] Skip link para `#main` funcional.
- [ ] Todas as imagens têm `alt`; decorativas com `alt=""`.
- [ ] Nenhum `onclick` inline, `div` clicável ou `href="#"` para ação.
- [ ] Botões têm `type` explícito.
- [ ] Formulários têm label persistente, `autocomplete` e erros associados.
- [ ] Foco visível em links, botões, campos, cards e menus.
- [ ] Modal prende foco, fecha com Esc e devolve foco ao gatilho.
- [ ] Alvos de toque ≥24×24 px.
- [ ] Contraste: texto normal ≥4.5:1; texto grande e UI ≥3:1. Meça os pares críticos.
- [ ] Uso de cor não é o único indicador.
- [ ] `prefers-reduced-motion` respeitado.
- [ ] Zoom de 200% sem perda de conteúdo.

### Como medir contraste

```bash
node .agents/skills/DesignQA&Audit-Reviewer/scripts/contrast.mjs \
  --tokens "<entrega>/tokens/tokens.css" \
  --fg text-primary --bg bg-canvas
```

O helper resolve `var()` entre tokens e calcula a razão WCAG. Verifique no mínimo: texto principal sobre canvas e superfície, texto sobre acento, texto sobre estados de erro/sucesso e borda de foco contra o fundo. Se o token usar alpha ou formato não suportado, registre como não verificável e explique.

## 6. Código e robustez

- [ ] CSS organizado por responsabilidade; sem regra de página em `components.css`.
- [ ] Sem `!important` em excesso.
- [ ] JS clássico, com `defer`, sem global vazando.
- [ ] Sem `innerHTML` com conteúdo de usuário.
- [ ] Sem `document.write`, polling ou timer desnecessário.
- [ ] Sem dependência de servidor para conteúdo principal.
- [ ] Nenhum arquivo órfão referenciado por engano.
- [ ] Nenhum segredo, token de API ou dado sensível no build.

## 7. Fechamento

- [ ] Todo achado tem arquivo:linha, evidência, impacto e correção sugerida.
- [ ] Achados baixos não foram omitidos.
- [ ] Observações estão separadas dos achados.
- [ ] O veredito corresponde à contagem (zero achados = aprovado).
- [ ] Se reprovado: o relatório termina no gate, sem commit e sem correção.
- [ ] Se aprovado: há instrução de teste local e mensagem de commit sugerida.
- [ ] Nenhum arquivo de código foi alterado durante a auditoria; o relatório foi arquivado apenas em `DesignQA&Audit-Reviewer=deliveries/`.
