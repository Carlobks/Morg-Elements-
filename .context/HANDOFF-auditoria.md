# Handoff: auditoria

## Objetivo

Auditar o projeto, guardar os testes e pôr as barreiras do Morg-laws, sem mudar visual, texto nem organização do texto.
Passo em curso: F0 a F7 feitos; plano da auditoria fechado. PR https://github.com/Carlobks/Morg-Elements-/pull/2 mergeado em `main` (`07c84c1`). O F7 está no PR https://github.com/Carlobks/Morg-Elements-/pull/3 (só docs; merge com o dono). Plano: `docs/planos/0001-auditoria.md`.

## Estado verificado (2026-12-07, ramo cbks/funny-johnson-to5utt)

F7 (2026-12-07): ramo `cbks/funny-johnson-to5utt` partiu de `main` em `07c84c1` (merge do PR 2; CI de `main` verde, `ubuntu-26.04`, `32 passed (1.2m)`). Artifact republicado no mesmo link, versão `1796630818-c054` (antes `1795617689-c8b8`, que tinha 981 linhas = 978 de `a1e33ad` + invólucro). `list_files`: os cinco arquivos; sha256 de `dados.js`, `efeitos.js`, `estilo.css`, `navegacao.js` igual ao do repositório; `index.html` 126 linhas contra 123 (só o invólucro do servidor). Visualizador: marca `ready`, 0 erros no console, painel «Os eixos» e card do Colérico abrem. Container novo preparado: `core.hooksPath`, `npm ci`, gitleaks 8.30.1 (sha256 OK).

Histórico até o F6:

O trabalho seguiu no ramo `cbks/inspiring-albattani-nn7w27`, que partiu de `ed207f9` (fim do ramo claude/temperamentos-elementos-qtbc9x, PR 1). F4: `a291a01` (o teste de referência grava os prints diferentes em `test-results/`) e `92a59ea` (relatório `docs/auditoria-2026-11-25.md`: 19 achados, 2113 de 2113 linhas). F5: `bd1a91d` (seção «Vazamentos e desempenho» no relatório: sem vazamento, heap ~1,3 MB estável em 5 rodadas, listeners 46, 0 rAF e 0 timers com a página parada; novo achado A20, quadros perdidos ao abrir/fechar o card com CPU 4× lenta, pelo `flip` de `navegacao.js:43–46`). F6: `bf87298` (A1) a `f098c7a` (A19), 12 commits, um por achado; relatório e plano em `4740cc2`. CI do push do F6 verde em `ubuntu-26.04` (jobs `testar` e `segredos`). Suíte agora com 32 testes (novo `tests/e2e/acessibilidade.spec.js`), ~70 s; comparação estrita (sem tolerância) 0 diferenças em 2 de 3 rodadas, a outra com o ruído conhecido do A1. Na sessão do F4: `scripts/testar.sh` 15 OK, `npm test` 8 passed, gitleaks sem achados.

Referência visual: `a1e33ad` (versão 10 do artifact https://claude.ai/artifact/SGPyWPBjHribgfeVFXvZsJ). Divisão do F2: `55a9635`. Barreiras do F3: `85ffc2d` e `cb48ea8`. CI no GitHub verde em `cb48ea8` e no commit seguinte (jobs `testar`, com os 8 testes do navegador, e `segredos`); vermelho só em `85ffc2d` (Python 3.11.9). O artifact publicado é idêntico ao `index.html` de `a1e33ad` (conferido por `diff`; só uma linha em branco do invólucro); não foi republicado depois da divisão (isso é o F7).

| Caminho | Status | O que é |
|---|---|---|
| `index.html` | limpo | 119 linhas: HTML, `<link>` das fontes e de `estilo.css`, e `<script src>` de `dados.js`, `efeitos.js`, `navegacao.js`, nesta ordem. |
| `estilo.css` | limpo | 247 linhas: o CSS antigo, sem mudança. |
| `dados.js` | limpo | 266 linhas: `EL`, `slug`, `ICO`, `icon`, `r`, `T`, `SUB`, `REFS`, montagem dos cards e da lista de fontes. |
| `efeitos.js` | limpo | 251 linhas: desenho do círculo (`Q`, `play`), revelação (`reduce`, `rvIO`), `FX`, `SUBFX`, `colFx`, `fxList`, `loop`, `kick`. |
| `navegacao.js` | limpo | 95 linhas: `SEQ`, `show`, `enter`, `leave`, `stepBy`, gestos, `openPanel`, `goRef`. |
| `docs/auditoria-2026-11-25.md` | limpo | Relatório do F4 (A1 a A19), do F5 (antes/depois, quadros por segundo, A20) e do F6 (tabela achado → commit → prova). |
| `docs/planos/0001-auditoria.md` | limpo | F0 a F6 marcados; F4 com o teste intermitente; seções «Para depois da auditoria» e «Depois do plano: projeto público, com uma release». |
| `package.json`, `playwright.config.js`, `tests/e2e/*` | limpo | Referência com tolerância (`LIMIAR_COR` 16, `LIMITE_PX` 0,05% em `apoio.js`), esperas de estado (`entrou`, `parado`), navegação com teclado, roda, `#ref` e movimento reduzido, e `acessibilidade.spec.js` (A17–A19). |
| `.githooks/` | limpo | F3 (`85ffc2d`): pre-commit (lista negra, `scripts/testar.sh`; identidade comentada), commit-msg (`tipo(área): …`), pre-push (`testar.sh`, `npm test`, gitleaks, npm audit). Ligado com `git config core.hooksPath .githooks` (config local: refazer em cada clone). |
| `scripts/portoes/`, `scripts/testar.sh` | limpo | Portões do Morg-laws sem mudança; `testar.sh` roda `tests/test_*.py` (15 testes, ~0,1 s). |
| `tests/test_*.py`, `tests/carregar_por_caminho.py` | limpo | Dados pessoais, tamanho (≤500 linhas, sem linha de base), fins de linha, planos e handoffs. |
| `.github/workflows/ci.yml` | limpo | Testes estáticos, Playwright e gitleaks; actions por SHA; `fetch-depth: 0`. |
| `.gitattributes`, `.nvmrc` | limpo | `* text=auto eol=lf`; Node 22.23.5. |

Prova do F2: os cinco arquivos juntados de volta (com `<style>`/`<script>` no lugar) = `index.html` antigo, `diff` vazio; `T`, `SUB`, `REFS` idênticos. `npm test` → `8 passed (58.1s)`. Sem `dados.js`, os testes ficam vermelhos (timeout no clique), então eles leem os arquivos novos.

Sondas do F3 (numa cópia descartável): recusados no commit o e-mail pessoal, o caminho `/home/<conta>`, o arquivo de 501 linhas (500 passa), o CRLF, o hash inexistente no handoff e a mensagem fora do formato; recusado no push um token `ghp_` falso (`leaks found: 1`). gitleaks 8.30.1 em todo o histórico: `no leaks found`. Instalado em `~/.local/bin` (sha256 conferido); numa sessão nova, reinstalar.

Teste intermitente (A1 do relatório): em 11 rodadas, 2 falhas (pc-claro, só `painel-fontes`, desvio máximo 1/255; celular-escuro, os 17 prints, quase tudo entre 1 e 7/255 nas bordas das letras). É o Chromium desenhando o texto de outro jeito sob carga (8 páginas ao mesmo tempo), não a página. Depois do F4, o pre-push falhou 2 vezes seguidas pelo A1 (celular-claro: 17 prints, `inicio: 3004 px`, desvio máximo 97/255; depois celular-escuro) e passou na 3.ª, sem pular o hook.

Sonda do F5: script Playwright+CDP no scratchpad (some com a sessão). Embrulha rAF/setTimeout/setInterval por `addInitScript`, chama `enter`/`leave`/`stepBy` direto (as `const` de topo são globais), mede com `Performance.getMetrics` após 2× `HeapProfiler.collectGarbage`; FPS com `Emulation.setCPUThrottlingRate` 4 e um laço de quadros próprio. Rodar pc e celular um de cada vez: juntos, o FPS cai.

## Decisões e porquê

- Do dono, no plano («Decisões do dono»): dividir o arquivo; Morg-laws proporcional; Playwright no pre-push e no CI; achados visuais só listados; ler em partes pequenas; clone de `a1e33ad` como referência.
- Do dono (F2, opção A): o desenho do círculo fica em `efeitos.js` e os cards em `dados.js`, para manter a ordem de execução original (os efeitos usam os cards e o `reduce`). A opção B (círculo em `navegacao.js`) mudaria a ordem.
- Do dono: pedidos visuais anotados para depois da auditoria (plano, seção «Para depois da auditoria»): botão de tema, mudar o lugar do «Rever a animação», o texto abaixo do círculo não explica que ele é tocável, e fechar os painéis faz a página subir de forma abrupta. Nada disso se faz antes do fim da auditoria nem sem o «sim».
- Técnica: comparação de pixels exige quadro determinístico (movimento reduzido emulado e `Math.random` com semente via `addInitScript`); o teste espera `document.fonts` antes de cada print. Limite: só o quadro parado é comparado.
- O CI do F3 vai precisar de `fetch-depth: 0` para o `git archive a1e33ad`.
- Do dono (F3): o portão de identidade e a lista negra ficam para quando o repositório estiver na máquina dele. Até lá o `identidade.py` está comentado no pre-commit e a lista negra só avisa.
- Do dono: no fim do plano, o projeto fica público com uma release (plano, seção «Depois do plano»): ver o que falta criar, um README bonito e cuidado com os dados pessoais.
- Técnica (F3): o tamanho dos arquivos sem linha de base (nenhum arquivo passa de 500 linhas); dos testes de docs, só planos e handoffs (o projeto não tem `docs/README.md`).
- Regras que continuam: repositório público, nada pessoal; só fontes primárias; nada se altera sem o «sim» do dono.
- Do dono (2026-12-04): «sim» para o F5 (feito).
- Do dono (2026-12-04): F6 com A1, A2, A3, A4, A6, A8, A9, A10, A15, A17, A18, A19. Fora: A5, A7, A16, A20 (mudam o visual) e A11–A14 (risco baixo).
- Do dono (2026-12-04): abrir o PR para `main` (feito, PR 2) e fazer o F7 em seguida (vale como «sim» para o F7).
- Do dono (2026-12-04): GitHub Pages talvez mais para frente, de graça; o artifact continua o principal. Pergunta em aberto: anotar no plano para depois do F7? Pages = público para qualquer um com o link e atualiza a cada merge no `main`.
- Do dono: pouco limite de uso; respostas e passos curtos.
- Técnica (F6): os seletores `data-theme` do CSS ficaram (A8), para o botão de tema anotado para depois; A18 com `inert` no resto da página, não com captura manual do Tab.
- Técnica (F5): o A20 fica só listado; no uso normal não aparece, e mexer no `flip` muda a animação (visual).
- Do dono (2026-12-04): a correção do A1 é a opção 1, tolerância na comparação (ignorar desvio pequeno de cor e aceitar poucos pixels acima). Fica para o F6, um commit.

## Descartado

- Causa do teste intermitente = partículas sorteadas de novo pelo `ResizeObserver`: no print `inicio` os canvas medem 0×0 e não há sorteio.
- Causa = transição da borda do `.tg`: desvio de 1/255 é ruído, não meia transição.
- Abrir textos clássicos (archive.org etc.): rede bloqueada, dono recusou liberar.
- Print com `fullPage: true`: canvas saem vazios.
- Guardar prints PNG no repositório como referência: desnecessário, o teste renderiza o clone de `a1e33ad` na hora.
- Hooks do Claude e `AGENTS.md`: fora da versão proporcional (dono).
- Python 3.11.9 no CI (o do modelo): `The version '3.11.9' with architecture 'x64' was not found for Ubuntu 26.04` → trocado por 3.13.18.
- Causa do teste intermitente = fonte latina atrasada: depois da espera, as faces latinas de todos os pesos já estão `loaded` → procurar outra causa.
- Portão de identidade agora: o dono adiou para a máquina dele; não reabrir antes.
- Contar quadros pelas chamadas de rAF da página (F5): com o card aberto há 2 laços, e a conta dá ~120/s → medir com um laço próprio.
- Tolerância calibrada no `npm test` só da referência: 8 rodadas sem falha. O ruído só aparece com a suíte inteira, e então sempre com os mesmos pixels (`inicio: 3004 px` no celular-claro).
- Sonda de CSS com seletor menos específico (`.brand{…}`): não pega, porque o original é `header.hero h1.brand`; use o mesmo seletor.
- Procurar vazamento de memória: 5 rodadas de estresse sem crescimento depois da 1.ª (F5); não refazer sem mudança no código.

## Próximos passos

1. Ver se o PR 3 foi mergeado (`gh api repos/carlobks/morg-elements-/pulls/3 --jq .merged`); se sim, recomeçar o ramo a partir do `main` antes de commit novo. Depois, perguntar ao dono se anota o GitHub Pages no plano («Depois do plano»).
2. Perguntar ao dono por onde começar depois da auditoria: os pedidos visuais (plano, «Para depois da auditoria») ou o projeto público com release («Depois do plano»). Nada sem o «sim».
3. Num container novo: `git config core.hooksPath .githooks`; `npm ci`; gitleaks 8.30.1 em `~/.local/bin` (sha256 do `.github/workflows/ci.yml`).
