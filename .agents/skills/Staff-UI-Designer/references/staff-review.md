# Rubrica de revisão staff

Leia antes de salvar qualquer entrega. O objetivo é sair do "achei bonito" e entrar em "isto reduz risco". Avalie cada critério de 1 a 5, registre evidência e corrija o que ficou abaixo de 4 antes de entregar — ou declare o risco conscientemente.

## Como avaliar

1. Abra a spec e os tokens lado a lado.
2. Para cada critério, dê uma nota e **uma evidência concreta** (seção, token, componente, ausência).
3. Identifique os dois critérios mais fracos e corrija-os.
4. Registre o resultado na seção 15 da spec, em uma linha: `Revisão staff: hierarquia 5, consistência 4, acessibilidade 4, …`.
5. Não use média para esconder um 2. Um único 2 em acessibilidade bloqueia a entrega.

## Critérios

### 1. Clareza de problema e escopo

- **5** — Uma frase explica quem, qual job e qual resultado; escopo e não-escopo são inequívocos; dependências têm dono.
- **3** — O objetivo existe, mas o escopo deixa margem para interpretação.
- **1** — A spec começa por pixels sem dizer o problema.

Pergunta: *se eu entregasse isto a um dev que nunca falou com o time, ele saberia o que NÃO construir?*

### 2. Hierarquia e foco visual

- **5** — Em cada tela há uma ação primária óbvia; a ordem de leitura sustenta a tarefa; nada compete sem motivo.
- **3** — Hierarquia funciona no desktop, mas se perde em mobile ou em estados de erro.
- **1** — Tudo tem o mesmo peso; múltiplos CTAs primários.

Pergunta: *qual é a única coisa que o usuário deve fazer nesta tela?*

### 3. Consistência sistêmica

- **5** — Componentes, espaçamento, raios, sombras e tipografia vêm de tokens; variações têm regra.
- **3** — Tokens existem, mas há valores soltos e variações ad hoc.
- **1** — Cada tela inventa seu próprio padrão.

Pergunta: *se eu criar a próxima tela amanhã, consigo fazer isso só com o que está documentado?*

### 4. Completude de estados

- **5** — Default, hover, focus, active, disabled, loading, vazio, erro, sem permissão e conteúdo extremo estão cobertos.
- **3** — Caminho feliz e erro estão cobertos; loading/vazio são genéricos.
- **1** — Só o caminho feliz.

Pergunta: *o que o usuário vê quando a requisição falha, demora ou volta vazia?*

### 5. Responsividade e reflow

- **5** — Cada faixa tem comportamento definido; prioridade de conteúdo em 320 px; tabelas e mídia têm regra.
- **3** — Breakpoints existem, mas o comportamento é "empilha tudo".
- **1** — Spec pensada só em 1440 px.

Pergunta: *o que some, o que empilha e o que continua essencial em 320 px?*

### 6. Acessibilidade

- **5** — WCAG 2.2 AA aplicado, pares de contraste medidos, teclado e leitor de tela considerados, exceções justificadas.
- **3** — Contraste e foco ok; formulários e estados dinâmicos incompletos.
- **1** — Cor como único indicador, foco removido, `div` clicável.

Pergunta: *consigo completar o fluxo inteiro só com teclado e entender o que está acontecendo?*

### 7. Conteúdo e microcopy

- **5** — Textos reais em todos os pontos críticos; erros dizem o que fazer; tom consistente; conteúdo extremo tratado.
- **3** — Copy principal ok; erros e vazios genéricos.
- **1** — Lorem ipsum em CTA ou navegação.

Pergunta: *o texto ajuda o usuário a decidir, ou só preenche espaço?*

### 8. Viabilidade de implementação

- **5** — Mapeamento HTML semântico, CSS por tokens, comportamentos de teclado claros, nada depende de magia.
- **3** — Especificado o suficiente, mas alguma interação exigirá decisão do dev.
- **1** — Spec visual sem contrato de implementação.

Pergunta: *há alguma decisão que o front-end terá de inventar?*

### 9. Verificabilidade (QA)

- **5** — Todo `Must` tem `AC-###` com verificação objetiva, viewport e evidência esperada.
- **3** — Critérios existem, mas alguns são subjetivos ("deve parecer fluido").
- **1** — Nenhum critério de aceite.

Pergunta: *um QA consegue marcar passa/não passa sem perguntar ao designer?*

### 10. Riscos e honestidade

- **5** — Suposições explícitas, riscos com mitigação, questões abertas com dono e impacto.
- **3** — Riscos listados, mas sem consequência clara.
- **1** — A spec apresenta suposições como fatos.

Pergunta: *o que pode dar errado, e o que fazemos se der?*

## Falhas recorrentes e correção

| Sintoma | Correção |
|---|---|
| Muitos tons de cinza "quase iguais" | Reduza a escala; mapeie cada uso a um papel semântico. |
| Componente com 6 variantes sem regra | Agrupe por intenção; elimine variantes que não mudam comportamento. |
| Estados descritos só por cor | Adicione ícone, texto, borda ou padrão. |
| "Mobile: empilha" | Diga a ordem, o que vira acordeão/menu, o que permanece visível. |
| Erro genérico "Algo deu errado" | Diga o que falhou, o impacto e a ação de recuperação. |
| Critério "design deve ser intuitivo" | Substitua por tarefa observável e tempo/erros aceitáveis. |
| Token semântico com valor hex | Referencie um primitivo. |
| Foco `outline: none` | Use `:focus-visible` com anel de 2 px e offset. |
| Modal sem retorno de foco | Especifique entrada, armadilha e retorno ao gatilho. |

## Perguntas de revisão final

1. Qual decisão desta spec eu não consigo defender com um "porque"?
2. Onde o dev vai me perguntar "e se…"?
3. Onde o QA vai dizer "isso não dá para testar"?
4. Qual estado eu não desenhei porque não queria pensar nele?
5. Se a marca mudar amanhã, quantos arquivos eu preciso tocar? (Se a resposta for "muitos", os tokens estão errados.)
