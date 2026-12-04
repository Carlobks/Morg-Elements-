# Auditoria do código (F4)

Plano: `docs/planos/0001-auditoria.md`. Aqui só há achados, sem nota única. Nada foi corrigido: as correções são o F6, uma por commit, só com o «sim» do dono. Achados visuais ficam só listados.

## Cobertura

Lidos 29 arquivos, 2113 linhas de 2113, em partes de até ~120 linhas.

| Grupo | Arquivos | Linhas |
|---|---|---|
| Página | `index.html` 119, `estilo.css` 247, `dados.js` 266, `efeitos.js` 251, `navegacao.js` 95 | 978 |
| Testes do navegador | `tests/e2e/apoio.js` 81, `navegacao.spec.js` 53, `referencia.spec.js` 24, `referencia.setup.js` 14, `playwright.config.js` 14, `package.json` 11 | 197 |
| Testes estáticos | `tests/test_dados_pessoais.py` 102, `test_tamanho_dos_arquivos.py` 64, `test_planos_e_handoffs.py` 61, `test_fins_de_linha.py` 54, `carregar_por_caminho.py` 44, `scripts/testar.sh` 6 | 331 |
| Hooks e CI | `.githooks/pre-commit` 43, `pre-push` 10, `commit-msg` 9, `.github/workflows/ci.yml` 58 | 120 |
| Portões do Morg-laws (sem mudança) | `scripts/portoes/mensagem_commit.py` 178, `antes_do_push.py` 141, `lista_negra.py` 63, `versao_lancada.py` 52, `identidade.py` 45 | 479 |
| Configuração | `.gitattributes` 2, `.nvmrc` 1, `.gitignore` 5 | 8 |

Fora: `docs/`, `.context/`, `.claude/skills/` (texto, não código), `package-lock.json` (gerado).

Medições: gitleaks 8.30.1 em todo o histórico (29 commits): `no leaks found`. Autores e committers: só e-mails noreply. axe-core 4.14.1, instalado fora do repositório, em 4 estados: claro e escuro, página inicial com os dois painéis abertos e modo foco.

## Achados

### Testes

**A1. Teste de referência intermitente: ruído do desenho de texto, não da página.**
- **Onde:** `tests/e2e/apoio.js:70–79`: `difPx` conta qualquer pixel diferente. Em `playwright.config.js:9–10` há 4 workers, e cada teste abre referência e trabalho juntos (`referencia.spec.js:9`): são 8 páginas ao mesmo tempo.
- **Como se pegou:** com os prints gravados (`a291a01`), 11 rodadas tiveram 2 falhas.
  - pc-claro: só `painel-fontes`, 59 px, desvio máximo 1/255, nos cantos dos botões.
  - celular-escuro: os 17 prints, de 286 a 2982 px. O desvio máximo é 95/255, mas quase todos os pixels ficam entre 1 e 7, nas bordas das letras, que estão no mesmo lugar.
- **O que é:** sob carga, o Chromium arredonda de outro jeito a posição de algumas letras. As partículas saem idênticas.
- **Descartado como causa:**
  - Partículas sorteadas de novo (`efeitos.js:245`): no print `inicio` os canvas medem 0×0 e nenhum `Math.random` é chamado.
  - Meia transição da borda do `.tg` (`estilo.css:194`): um desvio de 1/255 não é meia transição.
- **Decisão do dono (2026-12-04):** opção 1, tolerância na comparação (ignorar desvio pequeno de cor e aceitar poucos pixels acima disso). Fica para o F6.

**A2. Testes do navegador com esperas fixas e sem teclado.**
- `tests/e2e/apoio.js:52–62` e `navegacao.spec.js` esperam tempos fixos (`waitForTimeout`), não um estado. Sob carga, é a mesma família de falha do A1.
- `navegacao.spec.js` não testa o teclado: Enter e espaço num setor, Esc, ↑ ↓ (`navegacao.js:66–70`). Também não testa a roda do mouse (`:81–82`) nem a abertura por `#refN` no endereço (`:95`).

**A3. Código sem uso nos testes estáticos.** Em `tests/carregar_por_caminho.py:18–44`, `carregar` e `correr_como_script` vieram do modelo e nenhum teste os usa: os quatro testes importam só `RAIZ`. Os portões de `scripts/portoes/` não têm testes neste repositório; dependem dos do Morg-laws.

**A4. CI com imagem que muda sozinha.** `.github/workflows/ci.yml:17` e `:46` usam `runs-on: ubuntu-latest`, contra a regra «versões fixas» do próprio arquivo (`:3`). Foi a troca dessa imagem para Ubuntu 26.04 que quebrou o Python 3.11.9 no F3.

### Página: estrutura do HTML

**A5. Sem `<!DOCTYPE html>`: a página roda em modo de compatibilidade.** `index.html:1` começa no `<title>`. Medido: `document.compatMode` = `BackCompat` (quirks). Pôr o doctype pode mudar medidas de layout, então pede comparação com a referência.

**A6. Sem `lang` e sem `charset`.** Falta `<html lang="pt-BR">`: o axe acusa `html-has-lang` (sério) nos 4 estados, e o leitor de tela lê o texto com a pronúncia da língua padrão do aparelho. Falta também `<meta charset="utf-8">`: hoje o Chromium acerta o UTF-8 por adivinhação. Servida por HTTP sem o cabeçalho certo, os acentos podem quebrar.

**A7. Recurso externo: Google Fonts.** `index.html:4–6` carrega as três fontes de `fonts.googleapis.com` e `fonts.gstatic.com`. Com isso, o endereço IP de quem abre a página vai para o Google; sem rede, a página usa outras fontes. Os testes também dependem da rede (`apoio.js:31–33`).

### Página: código e dados sem uso

**A8. CSS sem uso.**
- `estilo.css:75–77` (`.jump`) e `:97` (`.sub.hl`): nenhum HTML ou JS usa essas classes.
- `:11` (`:not([data-theme="light"])`) e `:15–18` (`[data-theme="dark"]`): nenhum código põe `data-theme`. Podem servir ao botão de tema pedido para depois.

**A9. Dados sem uso em `dados.js`.**
- `desc` (12 entradas, linhas 32–64), `vizEl` (8) e `humor` (4, linhas 26–56) nunca são lidos.
- `busca` e `base` de `T.subs` (linhas 32–64) são sobrescritos em `:208` pelos de `SUB`, com textos diferentes (exemplo: Brisa, `:32` × `:81`). A página mostra os de `SUB`; quem editar `T` não vê a mudança.

**A10. Comentários.**
- `efeitos.js:120–121`: comentário duplicado.
- `estilo.css:1`: comentário desatualizado; os cards já não ficam em colunas na página.
- Comentários em inglês misturados com português: `estilo.css:1, 62`, `efeitos.js:1, 10, 51, 56, 59, 62`, `dados.js:263`.

### Página: robustez

**A11. O círculo depende da ordem de `T`.** `efeitos.js:12–16` pega os temperamentos por posição (`T[1]`, `T[2]`…). Reordenar `T` troca os quadrantes sem nenhum erro.

**A12. Globais entre arquivos e nenhum tratamento de erro.** `efeitos.js` usa `T`, `EL`, `subCor` e `rnd` de `dados.js`. `navegacao.js` usa `gLab`, `Q`, `svg`, `reduce`, `aliveT`, `colFx`, `wedge`, `annulus`, `sectors` e `subId`. Nenhum `getElementById` é conferido. Um erro num arquivo derruba os seguintes; a ordem dos `<script>` (`index.html:117–119`) é obrigatória.

**A13. `innerHTML` e `insertAdjacentHTML`.** Em `dados.js:242`, `:264` e `navegacao.js:9`, só entram dados fixos do próprio arquivo, sem entrada de quem usa: hoje não há risco de injeção. O risco aparece se os dados vierem de fora um dia.

**A14. Redimensionar reinicia os efeitos.** `efeitos.js:245`: cada disparo do `ResizeObserver` sorteia de novo todas as partículas dos cards e do `colFx`, e reinicia as camadas da terra (`terraIni`). Girar o celular recomeça a animação.

**A15. «Rever a animação» ignora o movimento reduzido na rolagem.** `efeitos.js:73` rola sempre com `behavior:'smooth'`, enquanto `navegacao.js:23` e `:91` respeitam `reduce`.

### Acessibilidade (medida, só listar)

**A16. Contraste abaixo de 4,5:1, só no tema claro** (axe `color-contrast`, sério; o escuro passa):
- Selo «parcial» das referências (`.pill.part`, `estilo.css:135`): #8a6d3b sobre #eef0f2 = 4,24:1. São 4 selos: ref. 2, 7, 9 e 10.
- Selo «conferida» (`.pill.ok`, `:134`): #2b7aa3 = 4,16:1.
- Nome do elemento nos cards (`.card .el`, `:86`): Ar #8a7fd0 = 3,04:1; Fogo #cf4f27 = 3,82:1.

**A17. Botões dentro de uma imagem.** `index.html:18`: o `<svg role="img">` contém os 16 setores com `role="button"` e `tabindex` (`efeitos.js:24`, `:38`). O axe acusa `nested-interactive` (sério) nos 4 estados: leitores de tela podem tratar o círculo como uma imagem só e esconder os botões.

**A18. O modo foco não segura o foco do teclado.** Medido: com o card do Fogo aberto, o 19.º Tab sai do `#focus` e vai para «Rever a animação» e para os dois botões de painel, escondidos atrás da sobreposição. O `#focus` (`index.html:102`) não tem `role="dialog"` nem `aria-modal`. O `aria-label` do `#fcirc` (`:103`) fica num `div` sem papel, e os leitores de tela o ignoram.

**A19. Estrutura.** Não há `<main>`: o axe acusa `landmark-one-main` e `region` (moderados) para a legenda e os painéis. No modo foco, o `h3` do card vem antes do `h2` da introdução (`heading-order`, moderado), porque `.fintro` fica depois de `#cols` (`index.html:110–111`).
