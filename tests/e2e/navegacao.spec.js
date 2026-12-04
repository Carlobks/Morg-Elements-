// Navegação pelo círculo, com a animação ligada: toque, gestos, voltar, referência, centro, painéis, teclado e roda.
// Sem esperas fixas (A2 da auditoria): cada passo espera o estado com expect.poll.
const {test,expect}=require('@playwright/test');
const {URL_TRABALHO,vigiaErros,entrou}=require('./apoio');

test.use({reducedMotion:'no-preference'});

// O que está na tela: subtipos visíveis (* = aberto), modo foco, texto do leitor de tela e card ativo.
const estado=p=>p.evaluate(()=>({
  subs:[...document.querySelectorAll('#cols .card.on details.sub')].filter(d=>!d.hidden).map(d=>d.id+(d.open?'*':'')).join(','),
  foco:document.body.classList.contains('focus'),
  sr:document.getElementById('fsr').textContent,
  card:document.querySelector('#cols .card.on')?.id}));
const espera=(p,msg)=>expect.poll(()=>estado(p),{message:msg});

// Arrasta na coluna do círculo, de (x,y0) a (x2,y1).
async function arrasta(p,[x,y0],[x2,y1]){
  await p.mouse.move(x,y0);await p.mouse.down();await p.mouse.move(x2,y1,{steps:5});await p.mouse.up()}

test('navegação pelo círculo',async({page:p})=>{
  const errs=vigiaErros(p);
  await p.goto(URL_TRABALHO);await entrou(p);

  await p.locator('#g-sectors path[aria-label^="Argila"]').click();
  await espera(p).toEqual({subs:'melancolico-argila*',foco:true,sr:'Argila, Melancólico, perto do Fleumático',card:'melancolico'});

  const b=await p.locator('#fcirc').boundingBox();
  const cx=b.x+b.width*.6, cy=b.y+b.height/2;
  await arrasta(p,[cx,cy-40],[cx,cy+30]);
  await espera(p,'para baixo').toMatchObject({subs:'fleumatico-gelo*',card:'fleumatico',sr:'Gelo, Fleumático, perto do Melancólico'});
  await arrasta(p,[cx,cy+40],[cx,cy-60]);
  await espera(p,'para cima').toMatchObject({subs:'melancolico-argila*',card:'melancolico'});
  await arrasta(p,[cx,cy+40],[cx,cy-60]);
  await espera(p,'para cima de novo').toMatchObject({subs:'melancolico-terra*',sr:'Terra, Melancólico, neutro'});

  await p.locator('#cols .card.on details.more summary').click();
  await p.locator('#cols .card.on sup.r a').first().click();
  await espera(p,'referência sai do foco').toMatchObject({foco:false});
  await expect(p.locator('#p-fontes'),'referência abre «As fontes»').toBeVisible();

  await p.evaluate(()=>scrollTo(0,0));
  await p.locator('path.core').first().click();
  await espera(p,'centro').toEqual({subs:'colerico-faisca,colerico-fogo,colerico-brasa',foco:true,sr:'Colérico, Fogo',card:'colerico'});

  const b2=await p.locator('#fcirc').boundingBox();
  await arrasta(p,[b2.x+10,b2.y+b2.height/2],[b2.x+110,b2.y+b2.height/2+5]);
  await espera(p,'para a direita volta').toMatchObject({foco:false});

  await p.locator('.tg[data-p="eixos"]').click();
  await expect(p.locator('#p-eixos'),'«Os eixos» abre').toBeVisible();

  expect(errs,'erros de JavaScript').toEqual([]);
  expect(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),'rolagem lateral').toBe(false);
});

test('teclado e roda do mouse',async({page:p})=>{
  const errs=vigiaErros(p);
  await p.goto(URL_TRABALHO);await entrou(p);
  const faisca=p.locator('#g-sectors path[aria-label^="Faísca"]');

  await faisca.focus();await p.keyboard.press('Enter');
  await espera(p,'Enter abre o setor').toMatchObject({subs:'colerico-faisca*',foco:true,card:'colerico'});
  await p.keyboard.press('ArrowDown');
  await espera(p,'↓ vai ao próximo').toMatchObject({subs:'colerico-fogo*'});
  await p.keyboard.press('ArrowUp');
  await espera(p,'↑ volta').toMatchObject({subs:'colerico-faisca*'});
  await p.keyboard.press('Escape');
  await espera(p,'Esc sai do foco').toMatchObject({foco:false});
  await expect.poll(()=>p.evaluate(()=>document.activeElement.getAttribute('aria-label')),{message:'o foco volta ao setor'})
    .toMatch(/^Faísca/);

  await p.locator('path.core').first().focus();await p.keyboard.press(' ');
  await espera(p,'espaço abre o centro').toMatchObject({foco:true,card:'colerico',subs:'colerico-faisca,colerico-fogo,colerico-brasa'});
  await p.keyboard.press('Escape');await espera(p).toMatchObject({foco:false});

  await faisca.click();await espera(p).toMatchObject({subs:'colerico-faisca*'});
  const b=await p.locator('#fcirc').boundingBox();
  await p.mouse.move(b.x+b.width*.6,b.y+b.height/2);await p.mouse.wheel(0,120);
  await espera(p,'a roda troca o subtipo').toMatchObject({subs:'colerico-fogo*'});

  expect(errs,'erros de JavaScript').toEqual([]);
});

test('endereço com #ref abre a referência',async({page:p})=>{
  const errs=vigiaErros(p);
  await p.goto(URL_TRABALHO+'#ref7');
  await expect(p.locator('#p-fontes'),'«As fontes» abre').toBeVisible();
  await expect(p.locator('#ref7'),'a referência aparece').toHaveClass(/\bin\b/);
  await expect(p.locator('#ref7'),'a referência fica na tela').toBeInViewport();
  expect(errs,'erros de JavaScript').toEqual([]);
});

test.describe('movimento reduzido',()=>{
  test.use({reducedMotion:'reduce'});
  test('«Rever a animação» rola sem animação (A15)',async({page:p})=>{
    await p.goto(URL_TRABALHO);await entrou(p);
    // Deixa o botão no alto da tela, com o círculo meio fora; a rolagem sem animação muda o scrollY no ato do clique.
    const [antes,depois]=await p.evaluate(()=>{const b=document.getElementById('replay');
      scrollTo(0,scrollY+b.getBoundingClientRect().top-10);const y=scrollY;b.click();return [y,scrollY]});
    expect(depois,'rolou no ato do clique').not.toBe(antes);
  });
});
