# Exceção Figma

Leia apenas quando a auditoria local não conseguir resolver uma dúvida material. A regra padrão continua sendo: **não chamar o MCP do Figma**.

## Quando a exceção é legítima

Uma dúvida legítima é aquela que:

1. **muda o veredito** — sem ela, você não consegue dizer se o build está fiel ou aprovado;
2. **não está respondida** em `delivery.json`, `spec/design-spec.md`, `nodes/<node-slug>/design-spec.md`, `tokens/tokens.css` ou `tokens/tokens.json`;
3. **não é preferência estética** — "não sei se esse espaçamento fica melhor" não é dúvida de QA;
4. **não é uma lacuna que o próprio artefato deveria resolver** — se a spec não define um estado obrigatório, isso é um achado de especificação, não um convite para consultar o Figma;
5. **tem impacto concreto** — você consegue descrever o que muda na aprovação.

Exemplos legítimos:

- a spec cita "layout de duas colunas no desktop", mas não define qual coluna é a principal e o build diverge; a hierarquia muda o critério de aceite;
- o nó tem uma variação de componente que a spec não descreve e o build implementou de outra forma; a fidelidade fica indeterminada;
- tokens e spec entram em contradição sobre um componente crítico e o manifesto não resolve.

Exemplos ilegítimos:

- conferir se a cor "ficou igual";
- buscar um token que não existe (reporte a lacuna);
- decidir se um ícone combina;
- preencher copy ausente;
- "só dar uma olhada" no arquivo inteiro;
- validar algo que a spec já afirma claramente.

## Checklist antes de pedir aprovação

- [ ] Li a spec raiz inteira, não só a seção que parece relevante.
- [ ] Li a spec do nó inteira.
- [ ] Li `tokens.css` e `tokens.json`.
- [ ] Li `delivery.json`, incluindo `openQuestions`.
- [ ] Procurei a resposta no README da entrega e em versões anteriores.
- [ ] Consigo formular a pergunta em uma frase objetiva.
- [ ] Consigo dizer o que muda no veredito em cada resposta possível.
- [ ] Consigo propor uma alternativa sem Figma.

Se qualquer item acima falhar, não peça Figma. Continue a auditoria local.

## Template de pedido

```markdown
## Dúvida que exige decisão humana

**Pergunta:** <uma frase objetiva>

**O que já consultei:**
- `spec/design-spec.md` §<seção>: <trecho>
- `nodes/<slug>/design-spec.md` §<seção>: <trecho>
- `tokens/tokens.css`: <tokens relacionados>
- `delivery.json`: <openQuestions/observação>
- <outros>

**Por que os artefatos não bastam:** <explique a lacuna ou contradição>

**Por que isso é material:** <o que muda no veredito>
- Se a resposta for A: <impacto>
- Se a resposta for B: <impacto>

**Impacto estimado na cota:** uma chamada de leitura ao nó `<id>`; possível segunda chamada apenas se o nó não contiver a resposta. Não estimo percentual da cota porque não tenho esse dado.

**Alternativa sem Figma:** <assumir a spec / marcar como não verificável / reprovar por evidência insuficiente>

**Pedido:** aguardo sua aprovação explícita para uma única chamada de leitura ao nó `<id>`. Nenhuma chamada será feita antes do seu "sim".
```

Se o usuário não responder, **não chame**. Encerre a auditoria com o item marcado como **não verificável** e, se isso impedir a aprovação, registre um achado de evidência insuficiente.

## Se o usuário aprovar

1. Faça apenas a leitura mínima do nó autorizado. Não navegue pelo arquivo, não abra outros nós, não exporte assets, não escreva nada.
2. Registre no relatório: nó consultado, motivo, o que foi observado e como isso alterou (ou não) o veredito.
3. Se a resposta ainda for ambígua, não insista com novas chamadas sem nova aprovação.
4. Se a leitura revelar que o build está errado, isso vira achado normal, com evidência e correção sugerida. Continua valendo o gate: não corrija.
5. Se a leitura confirmar o build, registre a confirmação e prossiga com a auditoria local.

## Se o usuário negar

- Não chame.
- Marque o item como **não verificável sem Figma**.
- Se o item for material para a aprovação, o veredito não pode ser APROVADO. Registre um achado Médio ou Crítico de "evidência insuficiente para validar <requisito>" e explique o que falta.
- Nunca aprove por suposição para destravar o pipeline.

## Limites

- Uma dúvida, uma chamada. Não transforme a exceção em sessão de design.
- A chamada é somente leitura. Nada de criar, editar, mover ou gerar código/design.
- O custo de cota é responsabilidade compartilhada: informe o número de chamadas e o motivo, sem inventar percentuais.
- A aprovação vale para aquela chamada e aquele nó, não para a auditoria inteira.
