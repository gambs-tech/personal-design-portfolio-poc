# Design Portfolio Site • Dez 26 — Especificação de UI (V0)

**Versão:** 0.1.0  
**Status:** draft  
**Última atualização:** 2026-12-07  
**Origem Figma:** https://www.figma.com/design/bpDus1NgPOkeukuEdhAKRl/Design-portfolio-site-%E2%80%A2-Dez-26?node-id=0-1  
**Nós analisados:** `0:1` (canvas AI-PoC), `8:573` (homepage 1280), `12:1061` (artigo 1280), `17:332` (homepage wide 1440)  
**Responsável:** Staff UI Designer

> V0 extraída diretamente do canvas **AI-PoC**. A especificação cobre a homepage e o template de artigo/projeto, com as regras de UX documentadas nos `notebox / pointerNote` do arquivo. Conteúdos marcados `[COPY PENDENTE]` são placeholders do Figma e não devem ir para produção.

## 1. Contexto e objetivos

- **Problema:** o designer precisa de um portfólio pessoal que apresente projetos, repertório e contato sem depender de uma plataforma de terceiros, funcionando como peça de avaliação por recrutadores, hiring managers e potenciais clientes.
- **Objetivo de negócio:** gerar conversas qualificadas (contato/entrevista) a partir da leitura de pelo menos um case, e permitir o download do currículo em um clique.
- **Objetivos de experiência:** (1) entender em menos de 10 segundos quem é o designer e qual problema ele resolve; (2) abrir um projeto e ler o case com conforto; (3) alternar o idioma sem perder contexto; (4) baixar o currículo ou iniciar contato sem procurar.
- **Restrições:** HTML5 semântico, CSS puro e JavaScript nativo; abertura direta por `file://`; publicação futura em GitHub Pages; sem backend e sem CMS nesta versão; WCAG 2.2 AA; PT-BR como idioma padrão.
- **Fora de escopo neste ciclo:** página de contato dedicada, página “Sobre mim” completa, listagem separada de projetos, autenticação, CMS, analytics, versão em inglês traduzida, assets finais de imagem e currículo em PDF.

## 2. Público, jobs e cenários

| Persona | Contexto de uso | Job principal | Frequência | Dispositivo |
|---|---|---|---|---|
| Recrutador / hiring manager | Abre o link recebido em processo seletivo, muitas vezes no notebook | Avaliar repertório, senioridade e fit em poucos minutos | Esporádica | Desktop, às vezes mobile |
| Potencial cliente | Chega por indicação ou rede social | Entender se o designer resolve o problema do negócio | Esporádica | Mobile e desktop |
| Par / comunidade de design | Chega por portfólio compartilhado | Ver processos, decisões e qualidade de execução | Esporádica | Desktop |

**Cenários críticos**

1. **Caminho feliz:** usuário abre a homepage, lê o hero, reconhece clientes na faixa de logos, abre um card de projeto, lê o artigo e volta pela navegação ou pelo botão voltar.
2. **Usuário recorrente:** volta para reler um case e usa o menu fixo para navegar; alterna para EN-US e espera que a escolha persista nas próximas páginas.
3. **Exceção:** imagem de projeto não carrega, currículo não está disponível ou o usuário está em viewport de 320 px; a página continua legível e nenhuma ação fica inacessível.

**Não-usuários / exclusões:** visitantes que esperam uma área logada, busca interna ou catálogo com dezenas de filtros. Não há autenticação nesta versão.

## 3. Escopo e não-escopo

**Entra**

- Header fixo com logo provisório, navegação (Contatos, Sobre mim, Projetos), botão primário “Currículo” e language toggle.
- Homepage: hero (título, ênfase, foto), faixa de logos de clientes, grade de 3 cards de projeto e frase de encerramento.
- Template de artigo/case: mídia de capa, título, ênfase, corpo de texto, figura com legenda e footer.
- Comportamento responsivo para 1280 px e ≥1440 px, com regras de adaptação para 768–1279 px e 320–767 px.
- Estados de carregamento, vazio, erro, offline, foco, hover, ativo e conteúdo extremo.
- Regras globais de idioma, navegação e transição entre páginas.

**Não entra**

- Conteúdo final dos cases, tradução EN-US, fotografias definitivas e arquivo de currículo: dependem do designer/proprietário.
- Páginas “Contatos” e “Sobre mim” completas; nesta versão elas são destinos de navegação a definir.
- Formulário de contato, envio de e-mail pelo site, agenda ou pagamento.
- Busca, filtros, paginação e CMS.
- Tema escuro: o Figma não especifica; não será inventado.

**Dependências externas**

- Logo definitivo e arquivo de currículo (PDF) — dono: designer.
- URLs de destino de “Contatos” e “Sobre mim” — dono: designer.
- Textos finais dos 3 projetos e do artigo — dono: designer.
- Imagens finais dos projetos — dono: designer.

## 4. Arquitetura de informação e fluxos

**Mapa de telas**

```text
Homepage (8:573)
├── Header fixo → Contatos | Sobre mim | Projetos | Currículo | PT/EN
├── Hero (título + ênfase + foto)
├── Faixa de clientes
├── Grade de projetos
│   └── Card (qualquer área) → Artigo do projeto (12:1061)   [Push left]
├── Footer statement
└── Language toggle → troca global PT-BR ⇄ EN-US

Artigo (12:1061)
├── Header fixo (mesmo componente)
├── Mídia de capa
├── Título + ênfase
├── Corpo do artigo (scroll vertical)
├── Figura + legenda
└── Footer statement
    └── Nav “Sobre mim” → Homepage                        [Push right]
```

**Navegação**

- **Global:** header fixo em todas as páginas. A rolagem do conteúdo passa por trás do header.
- **Local:** nenhuma navegação lateral ou breadcrumb nesta versão; o retorno é feito pelo header e pelo histórico do navegador.
- **Idioma:** controle global no canto superior direito; a escolha vale para todas as páginas do site.
- **Cards:** o card inteiro é o alvo de navegação para o artigo correspondente; o texto “Saber mais” é affordance visual, não um segundo link.

**Fluxo principal (passo a passo)**

1. Usuário chega na homepage em PT-BR e vê o hero com a promessa “Design para facilitar a vida das pessoas.”.
2. Percorre a faixa de clientes e a grade de projetos; cada card mostra imagem, título, resumo e affordance “Saber mais”.
3. Clica em qualquer ponto do card; o site navega para o artigo com transição **Push left**.
4. No artigo, o header permanece fixo e o corpo rola verticalmente para leitura.
5. Para voltar, usa o menu “Sobre mim” (transição **Push right**) ou o botão voltar do navegador.
6. A qualquer momento pode alternar PT/EN; o conteúdo textual de todas as páginas muda e a preferência é mantida.

**Regras de negócio visíveis na UI**

- O site inicia sempre em **PT-BR**.
- A troca de idioma altera todo o conteúdo textual do site e persiste entre subpáginas.
- Em monitores ≥1440×1024, o conteúdo permanece centralizado e o gutter do hero aumenta para **130 px**; o comportamento dos componentes interativos não muda.
- O header é fixo; o conteúdo rola por trás dele, sem deslocar o layout.
- O card inteiro é clicável; não há ação secundária dentro dele nesta versão.

**Regras de UX extraídas dos noteboxes / pointerNotes**

| ID | Notebox / elemento | Regra documentada no Figma | Implicação na implementação |
|---|---|---|---|
| UX-01 | `17:99` — Header | “Posição: fixo no topo da página; a rolagem da página passa por trás do header. Responsividade: centralizado e respeitando as margens laterais de padding.” | `position: fixed` (ou `sticky` com offset), fundo sólido, `z-index` acima do conteúdo, largura centralizada com gutter. Reservar espaço para não cobrir o início do conteúdo. |
| UX-02 | `17:154` — Button (Card) | “Direciona para 1.1…ArticleProjetodeOrquestração; transição Push left. Também ao clicar em qualquer lugar do Card também direciona.” | Card inteiro é link; a transição de página é Push left; o botão “Saber mais” não deve ser um link aninhado. |
| UX-03 | `17:206` — Conteúdo do artigo | “Header continua fixo no topo; Conteúdo de texto scroll vertical para leitura.” | Header fixo também no artigo; corpo com scroll natural da página, sem scroll interno aninhado. |
| UX-04 | `17:449` — Responsividade wide-desktop | “Comportamento para monitores iguais ou maiores que 1440×1024. Conteúdo segue centralizado, porém margens de hero aumentam para 130 (padding). Os comportamentos dos componentes interativos seguem os mesmos.” | Breakpoint ≥1440: hero com padding lateral de 130 px e container centralizado; nenhuma mudança de comportamento ou de estados. |
| UX-05 | `20:517` — Language-toggle | “Destinado a mudança (tradução de conteúdo) das páginas entre pt-br e en-usa. Assim que ativado, muda o conteúdo de cada página (textual), automaticamente… Uma vez que o usuário mudar em alguma página, muda-se o idioma em todas as outras sub-páginas. Por default, o site sempre carrega em pt-br (público alvo).” | Estado global de idioma, padrão PT-BR, persistência entre páginas e atualização de `lang` e de todos os textos. |
| UX-06 | `17:182` — Navigation Pill (Sobre Mim) | “Direciona para 1.0…Homepage; transição Push right.” | A pill “Sobre mim” leva à homepage com Push right; marcar estado atual quando aplicável. |
| UX-07 | `17:332` + pointer `17:443` | Reforça o breakpoint wide e a preservação dos comportamentos interativos em ≥1440. | Testar 1440×1024 com os mesmos fluxos de teclado, card e idioma de 1280. |
| UX-08 | `19:477` — Language-toggle (variantes) | Componente local com duas variantes: `BR-on` e `EN-on`. | Implementar como controle de duas opções com estado selecionado inequívoco, não como dois links independentes. |

> Os textos de corpo dos noteboxes (`Name`, `Header`, `Note`) são campos do componente de anotação. A regra válida é o conteúdo do campo de nota; os campos genéricos não devem ser copiados para a UI.

## 5. Layout, grid e responsividade

**Grid e container**

| Faixa | Largura | Colunas | Gutter | Margem | Container máx. |
|---|---|---|---|---|---|
| Compacta | 320–767 px | 4 | 16 px | 16 px | livre |
| Média | 768–1279 px | 8 | 24 px | 32 px | 1120 px |
| Desktop (Figma) | 1280–1439 px | 12 | 24 px | 40 px | 1200 px |
| Wide (Figma) | ≥1440 px | 12 | 32 px | 130 px no hero | 1200 px |

**Escala de espaçamento:** base 4 px — `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 130` px. Os valores vivem em `tokens/tokens.css`; nenhum espaçamento deve ser escrito solto no componente.

**Comportamento por faixa**

- **Desktop 1280:** header de 1200×99 com `top: 10px`, margem lateral de 40 px; hero com padding `50px 40px 40px`; faixa de logos centralizada; grade de 3 cards com 1072 px de largura e gap de 48 px; artigo com mídia de 656 px e figura de 716 px.
- **Wide ≥1440:** conteúdo centralizado em 1200 px; hero com padding lateral de 130 px; header mantém 1200 px; cards e artigo mantêm as mesmas larguras e comportamentos.
- **Média 768–1279:** header reduz padding lateral para 32 px; navegação pode quebrar para duas linhas ou virar menu; hero com título fluido (`clamp(44px, 6vw, 72px)`), foto ao lado do texto quando houver espaço e abaixo em 768–900 px; grade de projetos em 2 colunas e depois 1; artigo com mídia fluida até 656 px.
- **Compacta 320–767:** coluna única; header vira barra compacta com menu acessível por botão; language toggle permanece visível; hero empilha título, ênfase e foto; faixa de logos vira carrossel horizontal com scroll contido ou grade 2×3; cards empilham com imagem no topo; artigo com padding lateral de 16 px e figuras em 100% da largura.

**Prioridade de conteúdo em telas pequenas:** (1) título do hero; (2) ênfase; (3) foto; (4) primeiro projeto; (5) restante dos projetos; (6) currículo no menu; (7) idioma. Nada de conteúdo essencial pode depender de hover.

**Regras de reflow:** sem rolagem horizontal em 320 px; imagens com `max-width: 100%` e `height: auto`; a faixa de logos nunca deve empurrar o layout — usar `overflow-x: auto` com `scrollbar-width: thin` ou quebra em grade; o header não pode cobrir o foco do teclado.

## 6. Tipografia e hierarquia

**Famílias**

- Display e texto: **Inter** (fallback `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`). Peso 400, 600 e 700; itálico real para a ênfase do hero.
- Mono: apenas para metadados técnicos, se necessário (`ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`).

**Escala**

| Token | Tamanho / linha | Peso | Uso |
|---|---|---|---|
| `text-hero-title` | 72 / 86.4 px (1.2), tracking -3% | 700 | Título do hero na homepage e no artigo |
| `text-section-title` | 32 / 38.4 px (1.2) | 400 | Frase de encerramento e títulos de seção |
| `text-card-title` | 24 / 28.8 px (1.2), tracking -2% | 600 | Título do card de projeto |
| `text-body` | 16 / 22.4 px (1.4) | 400 | Corpo de card, navegação e textos de apoio |
| `text-body-large` | 18 / 27.9 px (1.55) | 400 | Corpo do artigo (assunção de leitura) |
| `text-body-small` | 14 / 19.6 px (1.4) | 400 | Legendas e metadados |
| `text-caption` | 12 / 16.8 px (1.4) | 400 | Legenda de figura |
| `text-nav` | 16 / 16 px (1) | 400 | Itens de navegação |

**Regras:** um `h1` por página; não pular níveis; no máximo três pesos por tela; comprimento de linha entre 45 e 75 caracteres; corpo principal nunca abaixo de 16 px em mobile; títulos usam `text-wrap: balance` quando suportado; a ênfase do hero é itálico e não deve ser usada como substituta de parágrafo.

## 7. Cor, superfícies e elevação

**Papéis semânticos**

| Token | Uso | Contraste mínimo |
|---|---|---|
| `bg-canvas` | fundo da homepage (âmbar) | — |
| `bg-surface` | header, cards e language toggle | — |
| `bg-subtle` | fundo do artigo | — |
| `text-primary` | títulos e texto principal | 4.5:1 sobre canvas/surface |
| `text-on-canvas` | ênfase e texto secundário sobre o âmbar | 4.5:1 sobre `bg-canvas` |
| `text-secondary` | resumo de card sobre superfície branca | 4.5:1 sobre `bg-surface` |
| `text-tertiary` | legendas e metadados sobre `bg-subtle` | 4.5:1 sobre `bg-subtle` |
| `text-accent` | link/ação “Saber mais” | 4.5:1 sobre `bg-surface` |
| `border-subtle` | borda de card e divisor | 3:1 quando funcional |
| `accent` | ação primária do card | 4.5:1 com `on-accent` |
| `focus-ring` | anel de foco | 3:1 contra a superfície adjacente |
| `danger` / `success` / `warning` | feedback de sistema | 4.5:1 com texto |

**Pares medidos**

| Par | Ração aproximada | Uso |
|---|---|---|
| `#1e1e1e` sobre `#e5a000` | 7.4:1 | Título do hero e footer statement |
| `#303030` sobre `#e5a000` | 5.9:1 | Ênfase do hero (ajuste de acessibilidade) |
| `#757575` sobre `#ffffff` | 4.6:1 | Resumo do card |
| `#8a226f` sobre `#ffffff` | 8.2:1 | “Saber mais” |
| `#ffffff` sobre `#303030` | 13.2:1 | Texto do botão “Currículo” |
| `#1e1e1e` sobre `#f5f5f5` | 15.3:1 | Corpo do artigo |
| `#444444` sobre `#f5f5f5` | 8.9:1 | Legenda do artigo |

> O Figma usa `#444444` na ênfase sobre o âmbar, o que resulta em ~4.3:1 e reprova para texto normal. A spec adota `text-on-canvas` (`#303030`) nesse contexto. O `#757575` só pode ser usado sobre superfície branca; sobre o âmbar ou sobre `#f5f5f5`, usar `#303030`/`#444444`.

**Tema:** claro apenas. Não há tema escuro especificado; não criar `prefers-color-scheme` sem requisito.

**Elevação**

| Token | Sombra | Uso |
|---|---|---|
| `shadow-sm` | `0 1px 2px rgb(0 0 0 / 0.08)` | header em repouso |
| `shadow-md` | `0 8px 24px rgb(0 0 0 / 0.12)` | card em hover e header com scroll |
| `shadow-lg` | `0 16px 48px rgb(0 0 0 / 0.18)` | uso reservado; não aplicar nesta V0 |

**Regras:** cor nunca é o único indicador de estado; no máximo uma cor de acento por tela (magenta apenas em ações); superfícies não competem com o conteúdo; bordas de card usam `border-subtle` e o card tem fundo branco sobre o âmbar, garantindo separação mesmo sem sombra.

## 8. Componentes e estados

### 8.1 Header fixo

- **Objetivo:** manter marca, navegação, currículo e idioma sempre acessíveis.
- **Anatomia:** `<header>` → logo/link home → `<nav>` com 3 pills → botão primário “Currículo” → language toggle (em linha separada à direita, 41 px abaixo do header).
- **Variantes:** desktop (1200×99), wide (mesma largura, gutter 130 no hero), compacta (barra com menu).
- **Estados:** default; hover em pills; focus-visible em todos os controles; active/pressed; scrolled (sombra `shadow-sm`); menu aberto (mobile); disabled não se aplica; loading não se aplica; erro não se aplica; vazio não se aplica.
- **Conteúdo extremo:** nomes de navegação longos não devem quebrar o header; permitir quebra em duas linhas ou reduzir para menu. “Currículo” em EN-US vira “Resume” (largura semelhante). Com 200% de zoom, o header pode crescer em altura, mas não pode sobrepor o conteúdo.
- **Responsivo:** ≥1024 px mantém a linha; 768–1023 px pode esconder as pills em menu; <768 px usa botão de menu com `aria-expanded` e painel; language toggle permanece visível.
- **Semântica:** `<header>` com `role="banner"` implícito; `<nav aria-label="Principal">`; logo é link para `index.html` com nome acessível “Página inicial”; botão de menu é `<button>`.
- **Teclado:** Tab na ordem logo → pills → Currículo → idioma; Esc fecha o menu mobile e devolve o foco ao botão; Enter/Space ativam.
- **Tokens:** `bg-surface`, `text-primary`, `header-height`, `header-offset`, `header-radius`, `header-gutter`, `shadow-sm`, `focus-ring`.
- **Não fazer:** header `position: absolute` que rola embora; `div` com `onclick`; ícone sem nome acessível.

### 8.2 Navigation Pill

- **Objetivo:** navegar entre as áreas principais e indicar a página atual.
- **Anatomia:** link com label de 16 px, padding horizontal de 12 px, altura de 32 px, raio pill.
- **Variantes:** default, hover, current/active, focus-visible; sem variante de tamanho nesta V0.
- **Estados:** default (texto `text-primary`, fundo transparente); hover (fundo `neutral-100` a 60%, texto `text-primary`); focus-visible (anel de 2 px `focus-ring` com offset 2 px); active (fundo `neutral-100`, texto `text-primary`); disabled (não aplicável; itens de navegação sempre disponíveis); loading e erro não aplicáveis.
- **Conteúdo extremo:** labels de até 24 caracteres sem quebra; acima disso, truncar com reticências e `title`/nome acessível completo. Em EN-US, “About me” e “Projects” são mais curtos.
- **Responsivo:** esconde no menu compacto; no menu mobile vira item de lista com altura mínima de 44 px.
- **Semântica:** `<a href="...">`; página atual com `aria-current="page"`.
- **Teclado:** Tab; Enter ativa.
- **Tokens:** `text-nav`, `radius-pill`, `space-3`, `text-primary`, `focus-ring`.
- **Não fazer:** usar `<button>` para navegação; remover foco; sinalizar atual apenas por cor (usar `aria-current` + fundo).

### 8.3 Botão primário “Currículo”

- **Objetivo:** iniciar o download do currículo em PDF.
- **Anatomia:** `<a>` com `download` ou `<button>` se o arquivo for gerado; label de 16 px; altura 32 px no header; padding horizontal 16 px; raio 8 px; fundo `bg-inverse`; texto `text-on-accent`.
- **Variantes:** small (header); medium (uso futuro); primária e subtle (cards).
- **Estados:** default; hover (fundo `#1e1e1e`, sem mudar o texto); focus-visible (anel `focus-ring` + offset `focus-offset`); active (fundo `#000000`); disabled (não aplicável se o PDF existir; se ausente, usar estado indisponível com texto “Currículo indisponível” e `aria-disabled="true"`); loading (spinner + “Baixando…” se o download demorar); erro (mensagem inline “Não foi possível baixar o currículo. Tente novamente.”); vazio não aplicável.
- **Conteúdo extremo:** “Resume” em EN-US; largura mínima de 96 px; não quebrar o label.
- **Responsivo:** no mobile, mantém no menu ou no topo; alvo mínimo 44×44 px no menu.
- **Semântica:** link com `download` e nome acessível; se indisponível, `<button disabled>` ou link com `aria-disabled` e explicação.
- **Teclado:** Tab; Enter/Space; Esc não aplicável.
- **Tokens:** `bg-inverse`, `text-on-accent`, `button-height-sm`, `radius-control`, `focus-ring`, `motion-hover`.
- **Não fazer:** usar “Enviar” ou “Clique aqui”; abrir PDF em nova aba sem avisar; prometer download que não existe.

### 8.4 Language Toggle

- **Objetivo:** alternar todo o conteúdo textual entre PT-BR e EN-US, com persistência global.
- **Anatomia:** container pill branco com borda `border-strong`, altura 41 px, raio full, padding 10 px/4 px; dois controles de 31×31 px com bandeiras; estado selecionado com fundo `neutral-100` e anel interno.
- **Variantes:** `BR-on` (padrão) e `EN-on`.
- **Estados:** default; hover (fundo `neutral-50` no controle não selecionado); focus-visible (anel de 2 px `focus-ring`); active/pressed; selected (`aria-pressed="true"` + fundo); disabled (não aplicável); loading (não aplicável); erro (se a tradução não carregar, manter o idioma atual e anunciar “Idioma não alterado. Tente novamente.”); vazio (não aplicável).
- **Conteúdo extremo:** bandeiras não são suficientes como único rótulo; incluir `aria-label` “Português do Brasil” e “English (United States)” e `title`; se houver espaço, adicionar “PT”/“EN” visível em telas pequenas.
- **Responsivo:** permanece visível em todas as faixas; no mobile pode ficar abaixo do header, alinhado à direita.
- **Semântica:** `<div role="group" aria-label="Idioma do site">` com dois `<button type="button" aria-pressed>`; o `lang` do `<html>` muda para `pt-BR` ou `en-US`; textos traduzidos recebem `lang` quando necessário.
- **Teclado:** Tab entre os dois botões; Enter/Space seleciona; setas esquerda/direita são opcionais (implementar como radio group se usar setas).
- **Tokens:** `bg-surface`, `border-strong`, `radius-pill`, `toggle-height`, `toggle-flag`, `focus-ring`, `motion-hover`.
- **Não fazer:** usar apenas cor/bandeira para indicar seleção; trocar apenas parte do conteúdo; resetar o idioma ao navegar.

### 8.5 Hero (título + ênfase + foto)

- **Objetivo:** comunicar posicionamento e personalidade em um primeiro olhar.
- **Anatomia:** `<section>` → `<h1>` com duas linhas → parágrafo de ênfase → foto circular à direita.
- **Variantes:** homepage (foto 196×208, borda 3 px `border-strong`) e artigo (mesmo título/ênfase, sem foto).
- **Estados:** default; hover não aplicável ao texto; focus-visible apenas se houver link; active não aplicável; disabled não aplicável; loading (skeleton de título e foto); erro (fallback de imagem com moldura e alt); vazio (se o título não existir, usar `[COPY PENDENTE]` visível, nunca espaço em branco).
- **Conteúdo extremo:** título com até 3 linhas em 320 px; usar `text-wrap: balance`; foto com `alt` descritivo; se a imagem falhar, manter o círculo com fundo `neutral-100` e um ícone neutro.
- **Responsivo:** 1280: título 72 px e foto à direita; 768–1279: título `clamp(44px, 6vw, 72px)`, foto abaixo ou ao lado; <768: empilha, foto 160×160, alinhada à esquerda.
- **Semântica:** `<h1>` único; parágrafo de ênfase como `<p>`; imagem com `alt` real (“Retrato do designer com um cachorro”); se decorativa, `alt=""`.
- **Teclado:** sem interação própria.
- **Tokens:** `text-hero-title`, `text-body`, `text-on-canvas`, `hero-photo-width`, `hero-photo-height`, `border-strong`, `radius-pill`.
- **Não fazer:** usar imagem de texto; colocar o título dentro de `<div>`; usar a foto como único conteúdo do hero.

### 8.6 Faixa de clientes (logo strip)

- **Objetivo:** criar prova social rápida com marcas reconhecíveis.
- **Anatomia:** `<section aria-label="Clientes">` → lista de logos (222×35 e 71×39) separados por ícones de seta (20×20).
- **Variantes:** estática em desktop; scroll horizontal contido no mobile.
- **Estados:** default; hover não aplicável (não é link nesta V0); focus-visible não aplicável; loading (skeleton de 5 blocos); erro (se um logo falhar, mostrar o nome da marca em texto); vazio (se não houver clientes, ocultar a seção inteira); disabled não aplicável.
- **Conteúdo extremo:** nomes de clientes longos não devem quebrar a faixa; limitar a 6 logos visíveis; no mobile, permitir scroll com `scroll-snap` e indicador visível.
- **Responsivo:** desktop centralizado; mobile em scroll horizontal com `padding-inline` e `scrollbar-width: thin`; nunca causar overflow na página.
- **Semântica:** `<ul>` de logos; cada logo é `<img>` com `alt` da marca; setas são decorativas (`aria-hidden="true"`).
- **Teclado:** se houver scroll, o container recebe `tabindex="0"` e `aria-label` para permitir rolagem por teclado; caso contrário, não é focável.
- **Tokens:** `space-6`, `space-12`, `bg-canvas`, `text-on-canvas`.
- **Não fazer:** animação automática de marquee; logos sem alt; usar imagens de marca sem autorização.

### 8.7 Project Card

- **Objetivo:** resumir um projeto e levar ao case completo.
- **Anatomia:** `<a class="card">` → mídia 160×160 → bloco de texto (título 24 px, resumo 16 px) → affordance “Saber mais” com seta.
- **Variantes:** 3 cards (Orquestração, Página de condo, Onboarding); variante com/sem imagem final.
- **Estados:** default (fundo branco, borda `border-subtle`, raio 8 px, padding 24 px); hover (sombra `shadow-sm`, `translateY(-2px)`, borda `neutral-500`); focus-visible (anel de 2 px `focus-ring` com offset 2 px); active (volta 1 px, sombra menor); disabled (não aplicável); loading (skeleton de imagem + 2 linhas + botão); erro (imagem fallback com `alt`; texto do projeto permanece); vazio (card não é renderizado se não houver projeto).
- **Conteúdo extremo:** título de até 2 linhas (`line-clamp: 2`), resumo de até 3 linhas (`line-clamp: 3`), card com altura mínima igual para os três; números grandes não se aplicam; em EN-US, textos podem ser 20% mais longos — testar.
- **Responsivo:** 3 colunas em ≥1024 px; 2 colunas em 768–1023 px; 1 coluna em <768 px, com imagem no topo e texto abaixo; largura do card acompanha o container, não fixa 325 px no mobile.
- **Semântica:** `<article>` + `<a>` ocupando todo o card; o texto “Saber mais” é `<span>` decorativo dentro do link; não aninhar `<button>`/`<a>`; nome acessível do link deve ser “Abrir projeto: [título]”.
- **Teclado:** Tab uma vez por card; Enter ativa; não há foco interno no “Saber mais”.
- **Tokens:** `bg-surface`, `border-subtle`, `card-radius`, `card-padding`, `card-media`, `card-title`, `text-secondary`, `text-accent`, `shadow-sm`, `motion-hover`, `focus-ring`.
- **Não fazer:** dois links para o mesmo destino; `div` clicável; hover como único indicador; cortar o título sem `title`/nome acessível.

### 8.8 Grade de projetos

- **Objetivo:** organizar os cards em uma leitura previsível.
- **Anatomia:** `<section aria-labelledby="projetos">` → `<h2>` visualmente oculto ou visível → `<ul>`/grid.
- **Variantes:** 3 itens (V0); vazia; carregando; erro.
- **Estados:** default; hover não aplicável ao container; focus-within (não altera layout); loading (3 skeletons); erro (mensagem + retry); vazio (mensagem “Projetos em breve” + link para contato).
- **Conteúdo extremo:** com 1 ou 2 projetos, os cards não devem esticar de forma estranha; usar `grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))` com máximo de 3 colunas.
- **Responsivo:** conforme 8.7.
- **Semântica:** `<section>` com heading; lista `<ul>`/`<li>` quando os cards forem itens de coleção.
- **Teclado:** foco percorre os cards em ordem de leitura.
- **Tokens:** `space-grid-gap`, `content-max`.
- **Não fazer:** ordem visual diferente da ordem do DOM; overflow horizontal.

### 8.9 Mídia de capa do artigo

- **Objetivo:** identificar visualmente o projeto antes da leitura.
- **Anatomia:** `<figure>` opcional → `<img>` 656×302, raio 20 px, `object-fit: cover`.
- **Variantes:** imagem retrato/paisagem; ausente.
- **Estados:** default; loading (skeleton com proporção 656:302); erro (fallback com texto “Imagem do projeto indisponível”); vazio (não renderizar a figura); hover/focus/disabled não aplicáveis.
- **Conteúdo extremo:** imagem sempre com `max-width: 100%`; em telas pequenas, altura automática; legenda opcional.
- **Responsivo:** desktop 656 px centralizado; mobile 100% da coluna.
- **Semântica:** `<img>` com `alt` que descreve o conteúdo; se decorativa, `alt=""`.
- **Teclado:** não focável.
- **Tokens:** `article-media-width`, `radius-media`, `bg-subtle`.
- **Não fazer:** usar a imagem como `background-image` sem alt; distorcer proporção.

### 8.10 Corpo do artigo (prose)

- **Objetivo:** permitir leitura longa com conforto.
- **Anatomia:** `<article>` → `<h1>` → ênfase → parágrafos → `<h2>`/`<h3>` quando houver → listas → links → figura.
- **Variantes:** texto curto, texto longo, com e sem figura.
- **Estados:** default; hover em links; focus-visible em links; active; disabled não aplicável; loading (skeleton de parágrafos); erro (mensagem “Não foi possível carregar o artigo.” + retry); vazio (mensagem “Conteúdo em produção.”).
- **Conteúdo extremo:** largura máxima de 640 px; 45–75 caracteres por linha; palavras longas com `overflow-wrap: anywhere`; títulos longos quebram em até 3 linhas; listas com marcador visível.
- **Responsivo:** padding lateral 40 px em desktop e 16 px em mobile; figuras podem ser mais largas que o texto; não usar colunas múltiplas.
- **Semântica:** `<article>`, `<h1>` único, `<p>`, `<ul>/<ol>`, `<strong>`, `<a>`; não usar headings para estilo.
- **Teclado:** links na ordem do texto; foco visível.
- **Tokens:** `text-body-large`, `text-primary`, `article-body-max`, `space-section-y`, `text-accent`, `focus-ring`.
- **Não fazer:** justificar texto; usar fonte menor que 16 px; esconder conteúdo atrás de “leia mais” sem necessidade.

### 8.11 Figura e legenda do artigo

- **Objetivo:** apoiar a narrativa do case com evidência visual.
- **Anatomia:** `<figure>` → `<img>` 716×517, raio 24 px → `<figcaption>` 12 px.
- **Variantes:** com legenda, sem legenda, múltiplas figuras.
- **Estados:** default; loading (skeleton); erro (fallback + texto alternativo); vazio (não renderizar); hover/focus/disabled não aplicáveis.
- **Conteúdo extremo:** legenda de até 2 linhas; imagem em 100% no mobile; `max-height` não deve cortar conteúdo importante.
- **Responsivo:** desktop 716 px; mobile 100% com raio 16 px.
- **Semântica:** `<figure>`/`<figcaption>`; `alt` descritivo; legenda não substitui o alt.
- **Teclado:** não focável.
- **Tokens:** `article-figure-width`, `radius-media-lg`, `text-caption`, `text-tertiary`.
- **Não fazer:** legenda apenas decorativa; texto dentro da imagem sem alternativa.

### 8.12 Footer statement

- **Objetivo:** encerrar a página com personalidade e um lembrete de autoria.
- **Anatomia:** `<footer>` → parágrafo de 32 px em duas linhas, com emoji opcional.
- **Variantes:** homepage e artigo.
- **Estados:** default; hover/focus/active/disabled não aplicáveis; loading/erro/vazio não aplicáveis.
- **Conteúdo extremo:** em 320 px, quebra em até 3 linhas; emoji com `aria-hidden="true"` e texto alternativo no `title` se necessário.
- **Responsivo:** desktop alinhado à esquerda com gutter; mobile com padding 16 px.
- **Semântica:** `<footer>` com `<p>`; não usar `<h2>` para a frase.
- **Teclado:** sem interação.
- **Tokens:** `text-section-title`, `text-primary`, `space-section-y`.
- **Não fazer:** usar a frase como CTA; contraste abaixo de 4.5:1.

## 9. Conteúdo e microcopy

**Tom de voz:** direto, humano e confiante; primeira pessoa; frases curtas; sem jargão de agência. Exemplo certo: “Design para facilitar a vida das pessoas.” Exemplo errado: “Soluções inovadoras e disruptivas de design centrado no usuário.”

| Contexto | Texto | Observação |
|---|---|---|
| Título do hero | Design para facilitar\na vida das pessoas. | Copy real do Figma; manter a quebra de linha |
| Ênfase do hero | Mais de dez anos pensando soluções que facilita a vida das pessoas, gera valor para empresas e constroem produtos marcantes. | Copy real; revisar concordância (“facilitam”/“constroem”) antes de publicar |
| Navegação | Contatos · Sobre mim · Projetos | Copy real |
| CTA primário | Currículo | Copy real; EN-US: “Resume” |
| Idioma | Português do Brasil / English (United States) | Nomes acessíveis; bandeiras não bastam |
| Card 1 — título | Projeto de Orquestração | Copy real |
| Card 1 — resumo | Texto explicando de forma resumida o que era o projeto, por que existiu principais dores e soluções. | `[COPY PENDENTE]` — substituir por resumo real de 1–2 frases |
| Card 1 — ação | Saber mais | Copy real; seta decorativa |
| Card 2 — título | Projeto página de condo | Copy real; revisar capitalização |
| Card 2 — ação | `[COPY PENDENTE]` | O Figma mostra “Button”; trocar por “Saber mais” |
| Card 3 — título | Projeto onboarding | Copy real |
| Card 3 — ação | `[COPY PENDENTE]` | O Figma mostra “Button”; trocar por “Saber mais” |
| Artigo — título | Design para facilitar\na vida das pessoas. | Placeholder herdado do hero; `[COPY PENDENTE]` para o título real do case |
| Artigo — corpo | `[COPY PENDENTE]` | O texto do Figma é conteúdo de exemplo sobre comunismo; não publicar |
| Artigo — legenda | Foto história de vitória | `[COPY PENDENTE]`; descrever a imagem real |
| Footer | Feito com amor para\nser desenvolvido por IA 💙 | Copy real do Figma; validar tom antes de publicar |
| Estado vazio de projetos | Projetos em breve. Enquanto isso, vamos conversar? | Proposta; CTA para contato |
| Erro de imagem | Imagem do projeto indisponível. | O que aconteceu, sem culpar o usuário |
| Erro de download | Não foi possível baixar o currículo. Tente novamente. | O que aconteceu + ação |
| Erro de idioma | Idioma não alterado. Tente novamente. | Manter o idioma atual |
| Offline | Você está sem conexão. O conteúdo já carregado continua disponível. | Banner persistente, se houver PWA/service worker; na V0 estática, usar apenas se aplicável |

**Regras:** sentence case; sem ponto final em labels e botões; erros sem culpar o usuário; CTAs com verbo específico; não usar “Button”, “Clique aqui” ou placeholders em produção; todo `[COPY PENDENTE]` deve ser resolvido antes do lançamento.

## 10. Acessibilidade

- **Nível alvo:** WCAG 2.2 AA.
- **Contraste:** pares críticos medidos na seção 7. O texto secundário sobre âmbar e sobre `bg-subtle` foi ajustado para `#303030`/`#444444`; `#757575` fica restrito a superfícies brancas.
- **Teclado:** skip link “Pular para o conteúdo” como primeiro foco; ordem lógica logo → navegação → currículo → idioma → conteúdo → cards; menu mobile fecha com Esc e devolve foco; cards são um único Tab cada.
- **Leitor de tela:** landmarks `header`, `nav`, `main`, `footer`; um `h1` por página; links com nomes acessíveis; imagens com `alt` real ou vazio se decorativas; mudanças de idioma anunciadas via `aria-live="polite"`.
- **Alvos de toque:** mínimo 24×24 px; no mobile, itens de menu e botões com 44×44 px.
- **Reflow/zoom:** 320 px e 200% sem rolagem horizontal e sem perda de conteúdo; header pode crescer, mas não cobrir o foco.
- **Movimento:** `prefers-reduced-motion: reduce` remove transforms e reduz transições a fade de 0–80 ms; nenhuma animação pisca mais de 3 vezes por segundo.
- **Formulários:** não há formulário nesta V0. Quando houver contato, labels persistentes, erros associados e `autocomplete`.
- **Idioma:** `<html lang="pt-BR">` por padrão; ao trocar para EN-US, atualizar `lang` e anunciar; trechos em outro idioma recebem `lang` local.
- **Exceções justificadas:** o language toggle usa bandeiras como reforço visual, mas não como único rótulo; o logo provisório é marcado como `[LOGO PENDENTE]` e recebe nome acessível “Página inicial”.

## 11. Movimento e interação

| Interação | Duração | Easing | Propriedade | Reduced motion |
|---|---|---|---|---|
| Homepage → Artigo (Push left) | 280 ms | `cubic-bezier(0.2, 0, 0, 1)` | `transform: translateX` + opacity | fade 80 ms, sem deslocamento |
| Artigo → Homepage (Push right) | 280 ms | `cubic-bezier(0.2, 0, 0, 1)` | `transform: translateX` + opacity | fade 80 ms, sem deslocamento |
| Hover de card | 120 ms | ease-out | `transform`, `box-shadow`, `border-color` | sem animação; troca instantânea |
| Header ao rolar | 120 ms | ease-out | `box-shadow` | sem animação |
| Language toggle | 120 ms | ease-out | `background-color` | sem animação |
| Foco visível | 0 ms | — | `outline` | igual |

**Regras:** movimento comunica causa e efeito; a transição de página não pode bloquear a interação; se o navegador não suportar View Transitions, usar navegação normal sem quebrar o fluxo; respeitar `prefers-reduced-motion` em todas as animações; nenhuma animação automática de logos.

## 12. Estados de sistema

| Estado | Quando ocorre | UI | Ação do usuário | Acessibilidade |
|---|---|---|---|---|
| Loading | Imagem ou conteúdo demora >300 ms | Skeleton com proporção reservada para hero, cards e artigo | — | `aria-busy="true"` no container; não anunciar cada skeleton |
| Vazio | Nenhum projeto publicado | “Projetos em breve. Enquanto isso, vamos conversar?” + link de contato | Abrir contato | Texto legível; não depender de cor |
| Erro | Falha ao carregar artigo ou imagem | Mensagem “Não foi possível carregar…” + “Tentar novamente” | Recarregar | `role="alert"`; foco no título da mensagem |
| Sem permissão | Não se aplica (sem autenticação) | — | — | — |
| Offline | Sem rede após carregamento inicial | Banner “Você está sem conexão.” se houver service worker; caso contrário, o navegador trata | Reconectar | Banner não depende de cor; `aria-live` |
| Sucesso | Download do currículo iniciado ou idioma alterado | Feedback “Download iniciado” / “Idioma alterado para English (US)” | Continuar | Anúncio educado `aria-live="polite"` |
| Primeira visita | Sem preferência de idioma | PT-BR por padrão; nenhum onboarding | — | `lang="pt-BR"` |
| Volume alto | Mais de 3 projetos no futuro | Grade com `auto-fit`, sem paginação nesta V0; se passar de 9, criar página de projetos | Navegar | Ordem de leitura preservada |

## 13. Mapeamento HTML/CSS

**Header fixo**

```html
<header class="site-header">
  <a class="site-header__logo" href="index.html" aria-label="Página inicial">
    <img src="assets/icons/logo.svg" alt="" width="40" height="35">
  </a>
  <nav class="site-nav" aria-label="Principal">
    <ul class="site-nav__list">
      <li><a class="nav-pill" href="#contatos">Contatos</a></li>
      <li><a class="nav-pill" href="index.html" aria-current="page">Sobre mim</a></li>
      <li><a class="nav-pill" href="#projetos">Projetos</a></li>
    </ul>
  </nav>
  <a class="btn btn--primary btn--sm" href="assets/curriculo.pdf" download>Currículo</a>
</header>
```

```css
.site-header {
  position: fixed;
  inset-block-start: var(--header-offset);
  inset-inline: 0;
  width: min(calc(100% - (2 * var(--space-page-gutter))), var(--content-max));
  min-height: var(--header-height);
  margin-inline: auto;
  padding-inline: var(--header-gutter);
  border-radius: var(--header-radius);
  background: var(--color-bg-surface);
  color: var(--color-text-primary);
  box-shadow: var(--shadow-sm);
  z-index: 20;
}
.site-header :focus-visible,
.card:focus-visible,
.nav-pill:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}
```

**Card de projeto (link único)**

```html
<article class="project-card">
  <a class="project-card__link" href="artigo.html" aria-label="Abrir projeto: Projeto de Orquestração">
    <img class="project-card__media" src="assets/images/projeto-orquestracao.jpg" alt="Ilustração do projeto de orquestração" width="160" height="160">
    <div class="project-card__body">
      <h2 class="project-card__title">Projeto de Orquestração</h2>
      <p class="project-card__summary">[COPY PENDENTE]</p>
      <span class="project-card__cta" aria-hidden="true">Saber mais <span class="icon-arrow">→</span></span>
    </div>
  </a>
</article>
```

```css
.project-card__link {
  display: grid;
  gap: var(--space-stack-lg);
  padding: var(--card-padding);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--card-radius);
  background: var(--color-bg-surface);
  text-decoration: none;
  color: inherit;
  transition: transform var(--motion-hover), box-shadow var(--motion-hover);
}
.project-card__link:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}
.project-card__summary {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
```

**Language toggle**

```html
<div class="lang-toggle" role="group" aria-label="Idioma do site">
  <button type="button" class="lang-toggle__option" aria-pressed="true" aria-label="Português do Brasil">
    <img src="assets/icons/br.svg" alt="" width="31" height="31">
  </button>
  <button type="button" class="lang-toggle__option" aria-pressed="false" aria-label="English (United States)">
    <img src="assets/icons/us.svg" alt="" width="31" height="31">
  </button>
</div>
```

**Artigo**

```html
<main id="conteudo">
  <article class="article">
    <figure class="article__cover">
      <img src="assets/images/capa.jpg" alt="[descrição da capa]" width="656" height="302">
    </figure>
    <h1 class="article__title">[COPY PENDENTE]</h1>
    <p class="article__emphasis">[COPY PENDENTE]</p>
    <div class="article__prose">
      <p>...</p>
      <h2>...</h2>
      <figure>
        <img src="assets/images/figura.jpg" alt="[descrição da figura]" width="716" height="517">
        <figcaption>[COPY PENDENTE]</figcaption>
      </figure>
    </div>
  </article>
</main>
```

**Regras:** elemento nativo primeiro; classes semânticas; custom properties dos tokens; nenhum estilo dependente de posição no DOM; foco visível obrigatório; `outline: none` proibido; não usar `onclick` em `div`; sem `fetch` local (quebra `file://`); sem dependência externa.

## 14. Critérios de aceite (QA)

| ID | Requisito | Verificação | Prioridade |
|---|---|---|---|
| AC-001 | A homepage abre via `file://` sem servidor e sem erro no console. | Abrir `index.html` com duplo clique no Chrome e Firefox; console limpo. | Must |
| AC-002 | O header permanece fixo no topo e o conteúdo rola por trás dele em homepage e artigo. | Rolar 800 px; header visível; nenhum conteúdo coberto no primeiro foco. | Must |
| AC-003 | O header respeita a largura de 1200 px e o offset de 10 px em 1280 px. | Medir header com DevTools em viewport 1280×1024: 1200×99, top 10. | Must |
| AC-004 | Em ≥1440×1024 o conteúdo fica centralizado e o hero usa padding lateral de 130 px. | Viewport 1440×1024; medir padding do hero = 130 px; header 1200 px. | Must |
| AC-005 | O card inteiro navega para o artigo com Push left. | Clicar no título, na imagem e na área vazia do card; destino correto; transição Push left. | Must |
| AC-006 | O card é um único alvo de teclado e não contém links/botões aninhados. | Tab até o card: um único foco; Enter abre; inspecionar DOM sem `<a>`/`<button>` interno. | Must |
| AC-007 | “Sobre mim” no artigo retorna à homepage com Push right. | No artigo, clicar em “Sobre mim”: homepage; transição Push right. | Must |
| AC-008 | O idioma inicia em PT-BR e o `html lang` é `pt-BR`. | Abrir em aba anônima; inspecionar `<html lang>`. | Must |
| AC-009 | Trocar para EN-US altera todos os textos e persiste ao navegar para o artigo e voltar. | Clicar em EN; conferir textos; navegar; voltar; idioma mantido; `lang="en-US"`. | Must |
| AC-010 | O idioma padrão não é alterado por navegação nem por recarregamento sem escolha do usuário. | Recarregar em PT e em EN; comportamento conforme a preferência salva. | Must |
| AC-011 | Todos os controles têm foco visível com anel de 2 px e offset 2 px. | Percorrer com Tab; comparar com `:focus-visible`; nenhum `outline: none`. | Must |
| AC-012 | A ordem de foco é lógica e inclui skip link. | Tab a partir do topo: skip link → logo → navegação → currículo → idioma → conteúdo. | Must |
| AC-013 | O contraste de todo texto atende 4.5:1 (texto normal) e 3:1 (texto grande). | Medir os pares da seção 7 com contrast checker; nenhum texto sobre âmbar usa `#757575`/`#444444`. | Must |
| AC-014 | O layout reflui em 320 px sem rolagem horizontal. | Viewport 320 px; `document.documentElement.scrollWidth <= 320`. | Must |
| AC-015 | Zoom de 200% não perde conteúdo nem cria rolagem horizontal. | Navegador em 200%; percorrer homepage e artigo. | Must |
| AC-016 | O menu mobile abre, fecha com Esc e devolve o foco ao botão. | Em 375 px, abrir/fechar por teclado; verificar `aria-expanded`. | Must |
| AC-017 | Imagens têm alt real ou vazio quando decorativas; nenhum alt genérico “imagem”. | Inspecionar todas as `<img>`; comparar com o conteúdo. | Must |
| AC-018 | Se uma imagem falhar, o layout mantém proporção e mostra fallback. | Bloquear a URL da imagem no DevTools; conferir skeleton/fallback e texto. | Should |
| AC-019 | O botão “Currículo” baixa um PDF existente e anuncia o início do download. | Clicar; verificar arquivo e anúncio `aria-live`. | Must |
| AC-020 | Se o PDF não existir, o controle fica indisponível com explicação, sem link quebrado. | Remover o PDF temporariamente; conferir estado e mensagem. | Should |
| AC-021 | A faixa de logos não causa overflow e mantém todos os logos acessíveis no mobile. | 320 px e 375 px; conferir scroll contido e `alt` de cada logo. | Should |
| AC-022 | Cards mantêm alturas equivalentes e títulos/resumos não estouram. | Inserir título de 2 linhas e resumo de 3 linhas; comparar alturas. | Should |
| AC-023 | `prefers-reduced-motion` remove deslocamentos e mantém feedback de foco. | Ativar a preferência no SO; navegar e abrir artigo. | Must |
| AC-024 | O artigo mantém header fixo e corpo com scroll vertical, sem scroll interno aninhado. | Rolar o artigo; header visível; apenas a página rola. | Must |
| AC-025 | Nenhum texto placeholder é publicado em título, CTA, navegação ou erro. | Buscar “Button”, “Texto explicando” e “COPY PENDENTE”; substituir por copy real ou remover. | Must |
| AC-026 | O site não depende de CDN, Google Fonts ou hotlink. | Inspecionar `link`/`script`/`img`; tudo local ou system font. | Must |
| AC-027 | O CSS usa as custom properties de `tokens/tokens.css`; nenhum hex solto em componentes. | Buscar `#` em `styles/components.css` e `styles/pages/*`; deve retornar apenas tokens. | Should |
| AC-028 | A homepage e o artigo têm um único `h1` e hierarquia de headings sem saltos. | Inspecionar outline de headings com extensão/DevTools. | Must |

**Matriz mínima de verificação**

- Viewports: 320, 375, 768, 1024, 1280, 1440 px.
- Navegadores: Chrome, Firefox e Edge atuais; Safari iOS se disponível.
- Teclado: percurso completo sem rato, incluindo menu mobile e cards.
- Zoom: 200%.
- Conteúdo: título curto, título longo, resumo longo, imagem ausente, projeto vazio e idioma EN-US.
- Rede: carregamento normal, imagem bloqueada e PDF ausente.

## 15. Decisões, suposições e riscos

**Decisões**

| # | Decisão | Alternativas descartadas | Motivo |
|---|---|---|---|
| D-01 | V0 cobre homepage + template de artigo, em 1280 e ≥1440. | Só homepage; incluir “Sobre mim” e “Contatos”. | O card já aponta para o artigo e o case é o job central do portfólio. |
| D-02 | Card inteiro é um único link. | Link no título + botão “Saber mais”. | Evita dois destinos concorrentes e atende à regra do notebox UX-02. |
| D-03 | Header fixo com fundo sólido e raio 16 px. | Header transparente com blur. | Garante legibilidade em qualquer seção e reduz risco de contraste. |
| D-04 | Idioma é estado global com padrão PT-BR e persistência. | Idioma por página; links separados PT/EN. | Atende ao notebox UX-05 e evita inconsistência entre páginas. |
| D-05 | Texto sobre âmbar usa `#303030`, não `#444444`. | Manter `#444444` do Figma. | `#444444` sobre `#E5A000` fica em ~4.3:1 e reprova em AA para texto normal. |
| D-06 | Responsividade abaixo de 1280 é inferida. | Não especificar mobile. | O portfólio será acessado por recrutadores em mobile; lacuna seria risco maior. |
| D-07 | Sem tema escuro. | Criar tema escuro “por estética”. | Não há requisito nem tokens no Figma. |

**Suposições**

- O frame `8:573` em 1280 px é a referência canônica; `17:332` é a variação wide, não uma tela independente.
- O artigo `12:1061` é o template para todos os projetos; o conteúdo sobre comunismo é placeholder e será substituído.
- As imagens de projeto e a foto são assets provisórios; os slots e proporções são os definitivos.
- “Contatos” e “Sobre mim” ainda não têm páginas próprias; na V0, “Sobre mim” retorna à homepage e “Contatos” deve apontar para âncora/e-mail a definir.
- O currículo será um PDF local em `assets/curriculo.pdf`; o arquivo ainda não existe.
- O idioma EN-US terá tradução humana; não será usado serviço de tradução automática em produção.

**Riscos**

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Copy dos cases não chegar antes do build | Alta | Alto | Manter `[COPY PENDENTE]` visível no HTML de desenvolvimento; bloquear publicação com AC-025. |
| Tradução EN-US atrasar | Média | Médio | Implementar a troca de idioma com dicionário local e marcar textos pendentes; não publicar tradução automática. |
| Logo provisório do Figma ir para produção | Média | Alto | Slot `[LOGO PENDENTE]` com nome acessível; validar substituição no QA. |
| Imagens pesadas prejudicarem o carregamento | Média | Médio | `width`/`height`, `loading="lazy"` fora do hero, formatos WebP/AVIF e orçamento de 200 KB por imagem de card. |
| Transições Push quebrarem em navegadores sem View Transitions | Baixa | Baixo | Fallback de navegação normal; nenhuma informação depende da animação. |
| Idioma persistido causar conteúdo misto | Baixa | Alto | Um único dicionário/estado global; teste AC-009 e AC-010 em todas as páginas. |
| Contraste do âmbar com textos cinza | Média | Alto | Tokens `text-on-canvas` e `text-primary`; teste AC-013. |

**Questões abertas**

- Qual é o destino real de “Contatos” (âncora, e-mail, formulário externo)? — dono: designer — bloqueia: não para a estrutura, sim para o link final.
- A página “Sobre mim” existirá nesta versão ou continuará apontando para a homepage? — dono: designer — bloqueia: não.
- Quais são os textos finais dos 3 cards e do artigo? — dono: designer — bloqueia: sim para publicação.
- O currículo em PDF está pronto? Qual o nome do arquivo? — dono: designer — bloqueia: sim para AC-019.
- Há mais de 3 projetos na V0? — dono: designer — bloqueia: não; a grade suporta 3 e prevê expansão.
- O logo definitivo será o símbolo do Figma ou uma marca própria? — dono: designer — bloqueia: sim para publicação.
- Há requisito de analytics/SEO? — dono: produto — bloqueia: não.

**Auditoria staff (rubrica)**

Revisão staff: escopo 5, hierarquia 5, consistência 5, estados 4, responsividade 4, acessibilidade 4, conteúdo 4, viabilidade 5, verificabilidade 5, riscos 5.  
Os dois pontos mais fracos (estados 4 e responsividade 4) foram mitigados com estados de sistema explícitos e regras por faixa; a lacuna residual é a ausência de design mobile no Figma, declarada como suposição. Conteúdo 4 porque a copy estrutural é real, mas a copy dos cases está marcada como pendente.

## 16. Anexos e referências

- Figma: https://www.figma.com/design/bpDus1NgPOkeukuEdhAKRl/Design-portfolio-site-%E2%80%A2-Dez-26?node-id=0-1
- Homepage: nó `8:573` (1280×1201) · Wide: nó `17:332` (1440×1024) · Artigo: nó `12:1061` (1280×1982)
- Noteboxes: `17:99` (header), `17:154` (card), `17:206` (artigo), `20:517` (idioma), `17:449` (wide), `17:182` (nav “Sobre mim”)
- Tokens: `tokens/tokens.json`, `tokens/tokens.css`
- Specs por nó: `nodes/node-8-573-homepage/design-spec.md`, `nodes/node-12-1061-article-projeto-orquestracao/design-spec.md`
- Referências de acessibilidade: WCAG 2.2 AA — contraste, reflow, foco visível, alvos de toque e `prefers-reduced-motion`.
