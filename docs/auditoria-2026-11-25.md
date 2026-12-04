# Auditoria do código (F4)

Plano: `docs/planos/0001-auditoria.md`. Só achados; nada aqui foi corrigido (as correções são o F6, com o «sim» do dono).

## Cobertura

Em curso. Lido até agora: `tests/e2e/` (183 linhas, com `playwright.config.js`) e trechos de `efeitos.js` (84–150, 225–251) e `estilo.css` (busca por `transition`).

## Achados

### A1. Teste de referência intermitente: ruído do desenho de texto, não da página

- **Onde:** `tests/e2e/apoio.js` (`difPx` conta qualquer pixel diferente) e `playwright.config.js` (`workers:4`, com referência e trabalho abertos juntos em `estados`: 8 páginas ao mesmo tempo).
- **Como se pegou:** `referencia.spec.js` passou a gravar os prints diferentes (`a291a01`); 11 rodadas da suíte, 2 falhas.
  - Rodada 1, pc-claro: só `painel-fontes`, 59 px, desvio máximo 1/255, nos cantos arredondados dos botões «Os eixos» e «As fontes».
  - Rodada 10, celular-escuro: os 17 prints, 286 a 2982 px; desvio máximo 95/255, quase tudo entre 1 e 7.
- **O que é:** as mesmas letras, no mesmo lugar, com a borda (antisserrilhado) desenhada um pouco diferente. O Chromium arredonda de outro jeito a posição de algumas letras quando a máquina está carregada. Os canvas de partículas saem idênticos.
- **Descartado como causa:** partículas sorteadas de novo pelo `ResizeObserver` (`efeitos.js:245`): no print `inicio` os canvas medem 0×0 e nenhum `Math.random` é chamado. Transição da borda do `.tg` (`estilo.css:194`): o desvio de 1/255 é ruído, não meia transição.
- **Saídas possíveis (decisão do dono):** tolerância na comparação (ignorar desvio pequeno, ou um teto de pixels); menos páginas ao mesmo tempo (referência e trabalho em sequência, ou menos workers); ou repetir o teste uma vez antes de dar vermelho.
