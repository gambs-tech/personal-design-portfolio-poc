# Checklist de acessibilidade — WCAG 2.2 AA

Leia ao fechar a seção 10 da spec e antes de aprovar uma entrega. Marque cada item como atendido, não aplicável ou exceção justificada. Uma exceção precisa de dono e prazo.

## Percepção

- [ ] **1.1.1** Toda imagem com conteúdo tem texto alternativo; imagens decorativas têm `alt=""`.
- [ ] **1.3.1** Estrutura semântica: headings em ordem, landmarks, listas, tabelas com cabeçalhos.
- [ ] **1.3.2** Ordem de leitura do DOM faz sentido sem CSS.
- [ ] **1.3.3** Instruções não dependem só de forma, tamanho, posição ou cor.
- [ ] **1.3.4** Orientação retrato/paisagem não é restringida, salvo necessidade essencial.
- [ ] **1.3.5** Campos de entrada têm propósito identificável (`autocomplete`).
- [ ] **1.4.1** Cor não é o único meio de transmitir informação.
- [ ] **1.4.3** Contraste de texto ≥4.5:1 (normal) e ≥3:1 (grande ≥24 px ou ≥18.66 px bold).
- [ ] **1.4.4** Texto redimensiona até 200% sem perda de conteúdo.
- [ ] **1.4.5** Texto real em vez de imagem de texto, exceto logotipos.
- [ ] **1.4.10** Reflow em 320 px de largura sem rolagem horizontal.
- [ ] **1.4.11** Componentes de UI e estados têm contraste ≥3:1 contra o fundo adjacente.
- [ ] **1.4.12** Espaçamento de texto ajustável (altura de linha 1.5×, parágrafo 2×, letter-spacing 0.12×, palavra 0.16×).
- [ ] **1.4.13** Conteúdo em hover/focus é dispensável, hoverable e persistente.

## Operação

- [ ] **2.1.1** Toda funcionalidade opera por teclado.
- [ ] **2.1.2** Nenhuma armadilha de foco; saída por Esc ou Tab.
- [ ] **2.2.1** Nenhum limite de tempo ajustável sem aviso/desativação (ou exceção essencial).
- [ ] **2.2.2** Conteúdo que se move/pisca/rola pode ser pausado, parado ou ocultado.
- [ ] **2.3.1** Nada pisca mais de 3 vezes por segundo.
- [ ] **2.4.1** Há mecanismo para pular blocos repetidos (skip link).
- [ ] **2.4.2** Cada página tem título descritivo.
- [ ] **2.4.3** Ordem de foco preserva significado e operação.
- [ ] **2.4.4** Propósito de links inferível pelo texto (ou contexto).
- [ ] **2.4.5** Múltiplos caminhos para localizar páginas quando aplicável.
- [ ] **2.4.6** Headings e labels descrevem o tema/função.
- [ ] **2.4.7** Foco visível em todos os elementos focáveis.
- [ ] **2.4.11** Foco não fica obscurecido por conteúdo fixo (header, banner de cookie).
- [ ] **2.5.1** Gestos de ponteiro têm alternativa de ponteiro único, se houver gesto multiponto.
- [ ] **2.5.2** Clique/toque não dispara no `mousedown`; cancelamento possível.
- [ ] **2.5.3** Label visível contém o nome acessível.
- [ ] **2.5.4** Funcionalidade por movimento do dispositivo tem alternativa.
- [ ] **2.5.7** Gestos de arrastar têm alternativa de ponteiro único.
- [ ] **2.5.8** Alvos de toque ≥24×24 px ou espaçamento equivalente.

## Compreensão

- [ ] **3.1.1** Idioma da página declarado (`lang="pt-BR"`).
- [ ] **3.1.2** Mudanças de idioma em trechos são declaradas.
- [ ] **3.2.1** Foco não dispara mudança inesperada de contexto.
- [ ] **3.2.2** Alterar um campo não dispara mudança inesperada de contexto, salvo aviso antes.
- [ ] **3.2.3** Navegação consistente entre páginas.
- [ ] **3.2.4** Identificação consistente de componentes com mesma função.
- [ ] **3.2.6** Ajuda acessível em local consistente (contato, chat, FAQ).
- [ ] **3.3.1** Erros identificados em texto, não só por cor.
- [ ] **3.3.2** Labels ou instruções para entrada de dados.
- [ ] **3.3.3** Sugestão de correção quando o erro é conhecido.
- [ ] **3.3.4** Confirmação, reversão ou revisão para ações financeiras/legais/dados.
- [ ] **3.3.7** Entrada redundante evitada (não pedir o mesmo dado duas vezes).
- [ ] **3.3.8** Autenticação sem teste cognitivo; permitir colar senha; alternativa de autenticação.

## Robustez

- [ ] **4.1.2** Nome, papel e valor expostos para todos os componentes.
- [ ] **4.1.3** Mensagens de status anunciadas sem mover foco (`aria-live`, `role="status"`).

## Verificações práticas antes de entregar

1. Percorra o fluxo inteiro só com Tab/Shift+Tab/Enter/Espaço/Esc.
2. Teste em 320 px e com zoom de 200%.
3. Ative `prefers-reduced-motion` e confirme que animações essenciais continuam compreensíveis.
4. Verifique os pares de cor críticos com um medidor de contraste.
5. Leia o fluxo com leitor de tela (NVDA, VoiceOver ou equivalente) ao menos no caminho principal.
6. Confira formulários: envie vazio, com erro e com sucesso; o foco vai para o erro?
7. Navegue com CSS desabilitado (quando viável) e confirme a ordem de leitura.
