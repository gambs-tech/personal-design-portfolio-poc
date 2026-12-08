# Estrutura do site e publicação

Leia ao iniciar um build novo ou ao ajustar a estrutura de arquivos.

## Árvore canônica

```text
<raiz-do-projeto>/
├── .agents/
├── Staff-UI-Designer=deliveries/     # somente leitura
├── index.html
├── artigo.html
├── styles/
│   ├── tokens.css
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   └── pages/
│       ├── home.css
│       └── artigo.css
├── scripts/
│   └── main.js
└── assets/
    ├── images/
    ├── icons/
    └── fonts/
```

Só crie `assets/fonts/` se houver fonte local. Só crie `pages/*.css` se a página tiver regras próprias. Evite arquivos vazios "para constar".

## Sincronização de tokens

`styles/tokens.css` é uma cópia fiel de `Staff-UI-Designer=deliveries/<entrega>/tokens/tokens.css`. Não edite o arquivo do site à mão: a fonte da verdade é a entrega.

PowerShell:

```powershell
Copy-Item "<entrega>\tokens\tokens.css" ".\styles\tokens.css" -Force
```

POSIX:

```bash
cp "<entrega>/tokens/tokens.css" ./styles/tokens.css
```

Depois confirme que o restante do CSS continua válido. Se a entrega removeu um token que o site usava, o build está quebrado até o token voltar ou o CSS ser ajustado.

## Ordem de carregamento

```html
<link rel="stylesheet" href="./styles/tokens.css">
<link rel="stylesheet" href="./styles/base.css">
<link rel="stylesheet" href="./styles/layout.css">
<link rel="stylesheet" href="./styles/components.css">
<link rel="stylesheet" href="./styles/pages/home.css">
```

Não use `@import` para tokens: ele atrasa o carregamento e dificulta a leitura da cascata. Links explícitos no `<head>` são mais previsíveis.

## Esqueleto de página

```html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>...</title>
  <meta name="description" content="...">
  <link rel="stylesheet" href="./styles/tokens.css">
  <link rel="stylesheet" href="./styles/base.css">
  <link rel="stylesheet" href="./styles/layout.css">
  <link rel="stylesheet" href="./styles/components.css">
  <link rel="stylesheet" href="./styles/pages/home.css">
  <script src="./scripts/main.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">Pular para o conteúdo</a>
  <header class="site-header">...</header>
  <main id="main" tabindex="-1">...</main>
  <footer class="site-footer">...</footer>
</body>
</html>
```

`tabindex="-1"` no `main` permite que o skip link mova o foco de verdade.

## `file://` — o que funciona e o que quebra

Funciona:

- HTML, CSS, imagens, SVG, fontes locais;
- `<script defer src="./scripts/main.js">` clássico;
- `dialog.showModal()`, `IntersectionObserver`, `matchMedia`, `localStorage` (com origem `file://`).

Não funciona:

- `type="module"` e `import` em vários navegadores por CORS;
- `fetch()` de arquivos locais;
- Service Workers;
- importação de JSON;
- caminhos absolutos de sistema.

Regra: se depende de servidor, não entra. Se precisar de módulos, avise que o requisito de duplo clique foi quebrado e proponha uma versão clássica.

## GitHub Pages

- Caminhos relativos com `./` funcionam em projeto e em `usuario.github.io/repo/`.
- Respeite maiúsculas/minúsculas: GitHub Pages é case-sensitive; Windows não é. Nomeie tudo em minúsculas.
- `index.html` na raiz é obrigatório.
- Não é necessário bundler. Opcionalmente, um `.nojekyll` vazio evita processamento do Jekyll, mas só adicione se o projeto usar arquivos que o Jekyll ignoraria.
- Links internos devem apontar para `./artigo.html`, nunca para `/artigo.html`.
- Não referencie `localhost`, `127.0.0.1` ou caminhos de máquina.

## Assets

- Prefira imagens locais já existentes no projeto. A skill não exporta do Figma; se a spec exigir uma imagem que não existe, registre a lacuna.
- Formatos: SVG para ícones/ilustrações vetoriais, WebP/AVIF para fotos, PNG só quando necessário.
- Sempre declare `width` e `height` para evitar layout shift; use `object-fit` para recortes.
- Imagens decorativas com `alt=""`; informativas com `alt` que descreve o propósito, não a aparência.
- Não baixe imagens aleatórias da internet. Placeholders devem ser gerados em CSS/SVG local a partir dos tokens.

## Atualização de uma tela

1. Confirme a entrega e o nó.
2. Releia a spec do nó e compare com o HTML existente.
3. Altere apenas o necessário: seção, componente, estilo de página ou comportamento.
4. Se a spec mudou tokens, recopie `tokens.css` e rode a auditoria.
5. Preserve URLs, âncoras e textos não afetados.
6. No handoff, diferencie "criado" de "alterado" e diga o que não foi tocado.

## Histórico de handoff

O site **não** é copiado para a pasta de entregas. O que fica versionado fora do código é o relatório de build:

```text
Senior-Front-End-Engineer=deliveries/<file-slug>--<fileKey>/
├── manifest.json
├── latest.md
└── builds/<timestamp>--<page-slug>.md
```

Grave o relatório antes de responder ao usuário. O `manifest.json` acumula builds e aponta para o último `latest.md`. Isso mantém o histórico sem criar uma segunda fonte de verdade para o HTML/CSS/JS.
