# Plano 0001: auditoria do projeto, testes guardados e barreiras (2026-11-25)

## Contexto

A página (`index.html`, 978 linhas, CSS, HTML e JS num arquivo) está pronta no visual. Nenhum teste está no
repositório (o de navegação existe só no scratchpad da sessão), nenhum hook está ligado e não há CI. O dono quer
guardar os testes, auditar o código, otimizar e procurar leaks, sem mudar o visual, o texto nem a organização do
texto. O jeito de fazer segue o Morg-laws (`modelos/`, skills `testes-e-provas`, `codigo-legivel`,
`auditoria-de-seguranca`, `cuidando-da-acessibilidade`).

## Decisões do dono

- Visual, texto e organização do texto não mudam; só o que está por trás — escolhido.
- Passo 0: um clone da versão atual (`a1e33ad`) como referência, conferindo a cada mudança — escolhido.
- Ler tudo em partes pequenas e juntar depois — escolhido.
- 978 linhas: dividir em arquivos (`index.html`, `estilo.css`, `dados.js`, `efeitos.js`, `navegacao.js`) — escolhido: dividir (recomendada: dividir).
- Morg-laws na versão proporcional (pre-commit, commit-msg, pre-push com gitleaks, CI, testes de dados pessoais, tamanho, fins de linha e handoff) — escolhido: proporcional (recomendada: proporcional).
- CI ou Playwright: o CI não substitui o Playwright. O CI é *onde* os testes rodam (uma máquina do GitHub); o Playwright é *o que* abre a página num navegador. Para testar uma página, o CI também precisa de um navegador. O que é mais leve é *rodar os testes pesados no CI* em vez de em cada commit — escolhido: Playwright, com os testes do navegador no pre-push e no CI, e só os testes estáticos (segundos) no pre-commit.
- Achados que mexeriam no visual (contraste, por exemplo): só listar no relatório — escolhido.

## Fora do escopo

- Qualquer mudança visual, de texto ou de ordem do texto, mesmo pequena (vai para o relatório, como sugestão).
- Hooks do Claude (`.claude/settings.json`, `guarda_do_git` etc.), `AGENTS.md`, mapa de regras e changelog: fora da versão proporcional.
- Catracas de tamanho de função e de nomes Python: não há código Python no produto.
- Os textos de `docs/pesquisa.md` e os dados `T`, `SUB`, `REFS` (só mudam de arquivo, nunca de conteúdo).

## Passos

Uma fase de cada vez, com o "sim" do dono; commit por caminho no fim de cada fase; a caixa marca-se com o hash.
Toda leitura de código é feita em partes de ~120 linhas, com notas por parte, juntadas no fim da fase.

- [x] **F0 — Referência.** (provado no scratchpad; guardado como teste no F1, `6972d7d`) Clone (git worktree) de `a1e33ad` fora do repositório. Script que abre a referência e a versão de trabalho lado a lado: prints da tela inicial, dos 4 cards e dos 12 subtipos, temas claro e escuro, celular (Pixel 5) e computador (1300 px), com movimento reduzido e `Math.random` com semente fixa para o quadro ser igual; e o texto completo da página e de cada card. *Prova:* referência contra ela mesma = 0 pixels e 0 caracteres diferentes; uma mudança de 1 px feita de propósito numa cópia é pega.
- [x] **F1 — Testes guardados.** `package.json` e `package-lock.json` com `@playwright/test` fixado (1.63.0, o desta máquina), só para testes. `tests/e2e/`: navegação (o `nav.js` do scratchpad: toques, gestos, voltar, toggles, referência, `errs`, `overflow`) e referência (o F0, que monta o clone de `a1e33ad` sozinho). *Prova:* `npx playwright test` verde; cada teste quebrado de propósito uma vez fica vermelho.
- [x] **F2 — Dividir o arquivo.** (`55a9635`) `index.html` só com o HTML; `estilo.css`; `dados.js` (`T`, `SUB`, `REFS`, sem mudar um caractere do conteúdo, mais a montagem dos cards e das fontes); `efeitos.js` (desenho do círculo e revelação, `FX`, `SUBFX`, `colFx`, laço); `navegacao.js` (`show`, `enter`, `leave`, gestos, painéis). O desenho do círculo ficou em `efeitos.js`, e não em `navegacao.js`, para manter a ordem de execução original (opção A do dono): os cinco arquivos juntados de volta dão o `index.html` antigo idêntico. Cada arquivo abaixo de 500 linhas. *Prova:* teste de referência com 0 diferenças; navegação verde; `diff` do conteúdo dos dados igual.
- [x] **F3 — Barreiras.** (`85ffc2d`; identidade e lista negra ficam para a máquina do dono, decisão de 2026-11-25; o pre-push roda `scripts/testar.sh`, `npm test`, gitleaks e npm audit) `.githooks/` (pre-commit, commit-msg, pre-push) e `scripts/portoes/` do Morg-laws; `tests/` Python (unittest, só biblioteca padrão): dados pessoais, tamanho dos arquivos, fins de linha, handoff; `.github/workflows/ci.yml` (actions por SHA, token só de leitura, Playwright e gitleaks). Pre-commit: testes estáticos; pre-push e CI: tudo. *Prova:* sonda de cada barreira (um e-mail pessoal num arquivo é recusado; um arquivo de 501 linhas é recusado; o CI verde no GitHub).
- [x] **F4 — Auditoria do código.** (`92a59ea`; 19 achados, 2113 de 2113 linhas; o teste intermitente é ruído do desenho de texto sob carga, e o dono escolheu tolerância na comparação para o F6) Incluir: o teste de referência falhou 2 vezes em ~12 rodadas da suíte inteira, só no pc-claro, com 250 a 600 px em todos os 17 prints; isolado, passa. Achar a causa (as faces de fonte latinas já estavam carregadas) e guardar os prints da falha. Ler cada arquivo em partes pequenas, anotar cada achado com arquivo e linha (bugs, código morto, CSS sem uso, `innerHTML`, recursos externos, tratamento de erro), gitleaks no histórico inteiro, acessibilidade medida (só listar). Relatório em `docs/auditoria-2026-11-25.md`: achados e cobertura (quantos arquivos e linhas lidos), sem nota única. *Prova:* contagem de linhas lidas = total; cada achado com local.
- [x] **F5 — Leaks e desempenho.** (sem vazamento: heap estável em ~1,3 MB após 5 rodadas, listeners 46, nenhum rAF ou timer pendente com a página parada; o único quadro perdido é ao abrir/fechar o card, A20) Abrir e fechar o card 100 vezes, trocar de subtipo 300 vezes: heap (CDP), laços `requestAnimationFrame` ativos com a página parada, listeners e timers. Quadros por segundo e tarefas longas com CPU 4× mais lenta. *Prova:* números antes e depois no relatório; heap estável depois do coletor de lixo.
- [x] **F6 — Correções aprovadas.** (`bf87298` a `f098c7a`: A1, A2, A3, A4, A6, A8, A9, A10, A15, A17, A18, A19; suíte de 8 para 32 testes; comparação estrita com 0 diferenças) Só o que o dono aprovar da lista do F4/F5, uma por commit. *Prova:* referência com 0 diferenças e navegação verde a cada commit.
- [x] **F7 — Publicar e fechar.** Republicar o artifact com os arquivos (`files`) no mesmo link; handoff atualizado. *Prova:* página publicada aberta; teste de referência contra a versão publicada. *Feito (2026-12-07):* versão `1796630818-c054` com os cinco arquivos; `dados.js`, `efeitos.js`, `estilo.css`, `navegacao.js` com sha256 igual ao do repositório; `index.html` difere só pelo invólucro do servidor (3 linhas, como antes); aberta no visualizador sem erro no console, painel «Os eixos» e card do Colérico abrem.

## Para depois da auditoria (pedidos do dono, 2026-11-25)

Mudam o visual ou o comportamento, por isso ficam fora desta auditoria. Nada feito; cada um pede o "sim" do dono.

- **Botão de troca de tema** (claro e escuro). Hoje a página só segue o tema do aparelho. Lugar a decidir; uma ideia do dono: ao lado do «Rever a animação».
- **Botão «Rever a animação»:** o dono quer que ele continue existindo, mas em outro lugar.
- **Texto abaixo do círculo:** não funciona como explicação. Numa pessoa que testou a página, ela nunca leu o texto e só descobriu que tocar numa parte do círculo abre algo porque o dono contou. Falta deixar claro, sem depender da leitura, que o círculo é tocável.
- **Fechar os painéis «Os eixos» e «As fontes»:** a página sobe de forma abrupta. Deveria ter uma animação suave.

## Prova

De ponta a ponta: o teste de referência (pixels e texto contra `a1e33ad`) prova que nada visível mudou; o de
navegação prova que tudo continua funcionando; as sondas provam que as barreiras pegam; o relatório conta o que foi
lido. Não verificado por máquina: a sensação das animações (só o dono prova olhando) e o comportamento em
navegadores além do Chromium (WebKit e Firefox ficam como pendência no relatório).

## Depois do plano: projeto público, com uma release (pedido do dono, 2026-11-25)

A intenção, no fim deste plano, é deixar o projeto público e lançar uma release. Nada feito; vira um plano próprio, com o "sim" do dono. Pontos a verificar:

- **O que falta criar** para um projeto público: levantar o que existe e o que falta (licença, `CHANGELOG`, versão, descrição do repositório, o que entra na release).
- **Um README bem bonito:** o que é o Morg Elements, o link da página, como rodar os testes, as fontes.
- **Cuidado com os dados pessoais:** conferir arquivos, histórico e mensagens de commit antes de abrir (o teste de dados pessoais e o gitleaks do F3 ajudam; a identidade e a lista negra ficam para a máquina do dono).
