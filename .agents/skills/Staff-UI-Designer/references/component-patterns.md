# Padrões de componentes e estados

Leia quando precisar especificar um componente comum. Use como ponto de partida, não como receita cega: adapte ao produto e registre o que mudou.

## Regra geral de estados

Todo componente interativo declara quais destes estados se aplicam e como cada um se parece e se comporta:

| Estado | Pergunta que responde | Sinal visual | Semântica |
|---|---|---|---|
| Default | como aparece em repouso? | base | estado nativo |
| Hover | o que indica que é clicável? | mudança sutil de superfície/borda | — |
| Focus-visible | onde o teclado está? | anel de 2 px com offset | `:focus-visible` |
| Active/pressed | a ação foi registrada? | deslocamento/escurecimento leve | `aria-pressed` se toggle |
| Disabled | por que não posso agir? | opacidade/contraste reduzido + motivo | `disabled` nativo |
| Loading | o sistema está trabalhando? | spinner/skeleton + ação bloqueada | `aria-busy` |
| Error | o que deu errado? | contorno + mensagem com ícone/texto | `aria-invalid` + `aria-describedby` |
| Selected/current | qual é o estado atual? | fundo + indicador não cromático | `aria-current`/`aria-selected` |
| Read-only | por que não posso editar? | superfície distinta + texto | `readonly` |

Não invente estado que não existe no produto. Não omita foco.

## Button

- **Semântica:** `<button type="button|submit">` para ação; `<a href>` para navegação. Nunca `div` clicável.
- **Anatomia:** ícone opcional (à esquerda ou direita) + label. Ícone sozinho exige `aria-label`.
- **Variantes:** primary, secondary, ghost, danger; sm (32 px), md (40–44 px), lg (48 px). Altura mínima clicável 44 px em mobile; 24 px é o piso WCAG.
- **Conteúdo extremo:** label longo quebra ou trunca? Prefira quebra em duas linhas a truncar ação crítica. Botão de largura total em mobile para CTA principal.
- **Loading:** mantém largura, troca label por spinner + texto acessível; impede duplo envio.
- **Disabled:** prefira explicar o motivo ao lado em vez de desabilitar silenciosamente. Se desabilitar, garanta que o motivo esteja visível.
- **Não fazer:** dois botões primários competindo; "OK" genérico; foco removido.

## Link

- **Semântica:** `<a href>` com destino real. Não use link como botão.
- **Estados:** hover (sublinhado/espessura), focus-visible, visited só se fizer sentido no contexto.
- **Conteúdo:** texto descreve o destino; nunca "clique aqui". Links externos indicam abertura em nova aba, se houver.

## Text field

- **Semântica:** `<label for>` persistente + `<input>`; helper e erro ligados por `aria-describedby`.
- **Estados:** default, hover, focus-visible, filled, disabled, read-only, error, success (se houver validação positiva).
- **Conteúdo extremo:** texto longo rola dentro do campo; não aumente a altura sem necessidade. Limite de caracteres visível quando existir.
- **Mobile:** `type` e `inputmode` corretos (`email`, `tel`, `numeric`); `autocomplete` quando aplicável; fonte ≥16 px para evitar zoom no iOS.
- **Erro:** mensagem abaixo do campo, específica, com o que fazer. Não use placeholder como label.

## Select

- **Semântica:** `<select>` nativo quando a lista é simples. Combobox customizado só com necessidade real (busca, agrupamento, multiseleção) e com teclado completo.
- **Estados:** os mesmos do text field; opção selecionada e opção desabilitada distintas.
- **Conteúdo extremo:** opções longas truncam com título acessível ou quebram; lista com muitas opções precisa de busca.

## Checkbox, radio e switch

- **Semântica:** `<input type="checkbox|radio">` com label; switch é `role="switch"` ou checkbox estilizado com label claro. Nunca use switch para ação que exige confirmação.
- **Alvo:** label inteiro clicável; alvo ≥24×24 px.
- **Estados:** checked, unchecked, indeterminate (checkbox), focus-visible, disabled, error em grupo.
- **Grupo:** `<fieldset>` + `<legend>` para conjuntos com pergunta comum.

## Card

- **Anatomia:** mídia opcional, título, metadados, corpo, ações.
- **Semântica:** `<article>` quando é unidade de conteúdo; heading interno coerente com a hierarquia da página. Card inteiro clicável deve ter um único link/botão real, não `onclick` no container.
- **Estados:** default, hover (se clicável), focus-within, selected, loading (skeleton), empty.
- **Conteúdo extremo:** título de 1–2 linhas com truncamento e título completo acessível; imagem com proporção fixa e `object-fit`.

## Modal / dialog

- **Semântica:** `<dialog>` nativo com `showModal()` quando possível; título associado via `aria-labelledby`.
- **Comportamento:** foco entra no primeiro elemento útil; armadilha de foco; Esc fecha; foco retorna ao gatilho; scroll do body bloqueado.
- **Estados:** loading, erro, confirmação destrutiva.
- **Mobile:** full-screen ou bottom sheet; ação primária sempre visível.
- **Não fazer:** modal para conteúdo que poderia ser página; modal sem saída; empilhar modais.

## Toast / feedback

- **Semântica:** container `aria-live="polite"` para sucesso e `role="alert"` para erro crítico. Não mova foco para o toast.
- **Comportamento:** some sozinho apenas para informação não crítica; erro persistente até dismiss.
- **Conteúdo:** mensagem curta com resultado; ação opcional ("Desfazer") quando aplicável.

## Tabs

- **Semântica:** `role="tablist"`, `role="tab"`, `role="tabpanel"`, com `aria-selected`, `aria-controls` e navegação por setas.
- **Estados:** selected, hover, focus-visible, disabled.
- **Mobile:** tabs viram scroll horizontal contido ou select; não esconda seções sem indicação.

## Table / lista de dados

- **Semântica:** `<table>` com `<caption>`, `<th scope>`; ordenação anunciada via `aria-sort`.
- **Estados:** loading (skeleton de linhas), vazio, erro, seleção, linha expandida.
- **Responsivo:** priorize colunas; em telas pequenas, converta para cards ou permita scroll horizontal com indicação. Nunca esconda ação crítica.
- **Conteúdo extremo:** truncamento com acesso ao valor completo; números alinhados à direita; datas em formato local consistente.

## Navegação

- **Semântica:** `<nav aria-label>`; item atual com `aria-current="page"`.
- **Mobile:** menu com botão que declara `aria-expanded`; foco gerido; fechar com Esc.
- **Estado ativo:** não depender só de cor; use peso, barra ou sublinhado.

## Empty state

- **Anatomia:** ícone/ilustração opcional, título, explicação curta, ação primária.
- **Conteúdo:** diga o que está vazio e o que fazer; não culpe o usuário.
- **Variantes:** primeira visita vs. filtro sem resultado vs. erro de carregamento — são estados diferentes, não o mesmo texto.
