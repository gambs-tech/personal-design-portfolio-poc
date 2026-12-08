# Playbook de implementação

Leia ao construir os componentes da spec. Os exemplos são pontos de partida: adapte nomes e estrutura à spec, mantendo semântica, tokens e estados.

## Base CSS

`base.css` cobre apenas o que é global e elementar:

```css
*,
*::before,
*::after { box-sizing: border-box; }

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  background: var(--color-bg-canvas);
  color: var(--color-text-primary);
  font-family: var(--text-body-family);
  font-size: var(--text-body-size);
  font-weight: var(--text-body-weight);
  line-height: var(--text-body-leading);
}

img, svg, video { display: block; max-width: 100%; }

button, input, select, textarea { font: inherit; color: inherit; }

a { color: inherit; }

:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

.skip-link {
  position: absolute;
  left: var(--space-4);
  top: var(--space-4);
  transform: translateY(-200%);
  background: var(--color-bg-surface);
  color: var(--color-text-primary);
  padding: var(--space-2) var(--space-4);
  z-index: 100;
}
.skip-link:focus { transform: translateY(0); }

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
```

`1px` em hairlines e o tamanho do `visually-hidden` são estruturais; cores, fontes e espaçamentos continuam vindo de tokens.

## Layout e container

```css
.container {
  width: 100%;
  max-width: 80rem;
  margin-inline: auto;
  padding-inline: var(--space-4);
}

@media (min-width: 48rem) {
  .container { padding-inline: var(--space-6); }
}

.section { padding-block: var(--space-12); }

.grid {
  display: grid;
  gap: var(--space-6);
}

@media (min-width: 48rem) {
  .grid--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
```

Use `minmax(0, 1fr)` para evitar estouro por conteúdo longo. Prefira `gap` a margens entre irmãos.

## Header e navegação mobile

```html
<header class="site-header">
  <div class="container site-header__inner">
    <a class="site-header__brand" href="./index.html">Marca</a>
    <button class="nav-toggle" type="button"
            aria-expanded="false" aria-controls="site-nav">
      <span class="visually-hidden">Abrir menu</span>
      <svg aria-hidden="true" ...></svg>
    </button>
    <nav class="site-nav" id="site-nav" aria-label="Principal">
      <ul class="site-nav__list">
        <li><a href="./index.html" aria-current="page">Início</a></li>
        <li><a href="./artigo.html">Artigo</a></li>
      </ul>
    </nav>
  </div>
</header>
```

```js
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('site-nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('is-open', !open);
    toggle.querySelector('.visually-hidden').textContent = open ? 'Abrir menu' : 'Fechar menu';
  });
}
```

O CSS mobile esconde `site-nav` até `.is-open`; em `min-width: 64rem`, mostra sempre e esconde o botão. Nunca esconda o menu sem botão acessível.

## Botões e links

```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: var(--space-12);
  padding-inline: var(--space-4);
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  background: var(--color-bg-surface);
  color: var(--color-text-primary);
  text-decoration: none;
  cursor: pointer;
  transition: background-color var(--motion-hover) var(--easing-standard);
}
.btn--primary {
  background: var(--color-accent);
  color: var(--color-text-on-accent);
}
.btn--primary:hover { background: var(--color-accent-hover); }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }
.btn[aria-busy="true"] { cursor: progress; }
```

`min-height: var(--space-12)` usa 3rem. Se a entrega tiver um token de altura de controle, use-o; se não tiver e a altura exigida for específica, registre a lacuna em vez de criar um valor local.

## Cards

```html
<article class="card">
  <img class="card__media" src="./assets/images/capa.webp" alt="" width="640" height="360" loading="lazy">
  <div class="card__body">
    <p class="card__eyebrow">Categoria</p>
    <h2 class="card__title"><a href="./artigo.html">Título real do conteúdo</a></h2>
    <p class="card__excerpt">Resumo em até duas linhas.</p>
  </div>
</article>
```

O link fica no título, não no `<article>` inteiro. Se o card todo for clicável, use um único link com `::after` cobrindo a área e garanta que não haja outros links dentro.

## Formulários

```html
<div class="field">
  <label class="field__label" for="email">E-mail</label>
  <input class="field__input" id="email" name="email" type="email"
         autocomplete="email" aria-describedby="email-help email-error"
         aria-invalid="false" required>
  <p class="field__help" id="email-help">Usaremos apenas para contato.</p>
  <p class="field__error" id="email-error" hidden>Informe um e-mail válido, como nome@dominio.com.</p>
</div>
```

Validação progressiva: o HTML valida sozinho; o JS melhora a mensagem e move o foco para o primeiro erro. Nunca substitua a validação nativa por uma que quebra sem JS.

## Modal

```html
<button class="btn" type="button" data-open-dialog="newsletter">Assinar</button>
<dialog class="dialog" id="newsletter" aria-labelledby="newsletter-title">
  <h2 id="newsletter-title">Receba novidades</h2>
  <form method="dialog">...</form>
  <button class="btn" type="button" data-close-dialog>Fechar</button>
</dialog>
```

```js
document.querySelectorAll('[data-open-dialog]').forEach((trigger) => {
  const dialog = document.getElementById(trigger.dataset.openDialog);
  if (!dialog) return;
  trigger.addEventListener('click', () => dialog.showModal());
});
document.querySelectorAll('[data-close-dialog]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog')?.close());
});
```

`<dialog>` já entrega foco, Esc e backdrop. Não reimplemente armadilha de foco.

## Accordion

Use `<details>`/`<summary>` sempre que possível: funciona sem JS e é acessível por padrão. Customize o marcador com CSS e mantenha o foco visível. Use botão + `aria-expanded` apenas quando precisar de animação de altura ou conteúdo dinâmico.

## Tabs

Só implemente tabs se a spec pedir. Precisa de `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, `role="tabpanel"` e navegação por setas. Se o conteúdo for curto, prefira seções empilhadas com headings: menos código, mais acessível.

## Tabelas responsivas

```css
.table-wrap { overflow-x: auto; }
.table { width: 100%; border-collapse: collapse; }
.table th, .table td { padding: var(--space-3); text-align: left; }
```

Em telas pequenas, priorize colunas ou converta linhas em cards com `data-label`; não esconda a ação principal. Nunca use `display: block` em `<table>` sem cuidar dos papéis acessíveis.

## Animações sutis

```css
.reveal {
  opacity: 0;
  transform: translateY(var(--space-2));
  transition: opacity var(--motion-enter) var(--easing-standard),
              transform var(--motion-enter) var(--easing-standard);
}
.reveal.is-visible { opacity: 1; transform: none; }

@media (prefers-reduced-motion: reduce) {
  .reveal { opacity: 1; transform: none; transition: none; }
}
```

```js
const items = document.querySelectorAll('.reveal');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduced || !('IntersectionObserver' in window)) {
  items.forEach((item) => item.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  items.forEach((item) => observer.observe(item));
}
```

Nunca esconda conteúdo que precisa existir sem JS. Se o JS falhar, o texto deve continuar legível.

## Lista de verificação de CSS

- Nenhuma cor literal fora de `tokens.css`.
- Nenhuma `font-family`, `font-size`, `font-weight` literal.
- Nenhum `padding`, `margin`, `gap` com valor fixo fora de `0`/`auto`/token.
- `border-radius`, `box-shadow` e `transition` via token.
- Estados interativos presentes.
- `:focus-visible` visível.
- `prefers-reduced-motion` tratado.
- Sem `!important` desnecessário.
- Sem seletor por ID para estilo.
