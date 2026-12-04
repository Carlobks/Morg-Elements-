// Acessibilidade medida na auditoria (A17 a A19): o que o leitor de tela e o teclado encontram.
const {test,expect}=require('@playwright/test');
const {URL_TRABALHO,entrou}=require('./apoio');

test('o círculo é um grupo com os 16 botões dentro (A17)',async({page:p})=>{
  await p.goto(URL_TRABALHO);await entrou(p);
  // Um role="img" com botões dentro é «nested-interactive» no axe: o leitor de tela pode ler o círculo como uma imagem só.
  const circ=p.getByRole('group',{name:/^Círculo dos temperamentos/});
  await expect(circ).toHaveCount(1);
  await expect(circ.getByRole('button')).toHaveCount(16);
});

test('o modo foco é um diálogo que segura o Tab (A18)',async({page:p})=>{
  await p.goto(URL_TRABALHO);await entrou(p);
  await p.locator('#g-sectors path[aria-label^="Fogo"]').click();
  await expect(p.getByRole('dialog',{name:'Os temperamentos e seus subtipos'})).toBeVisible();
  // 40 Tabs: o foco fica dentro do #focus ou passa pelo body (a barra do navegador), nunca atrás da sobreposição.
  const fora=[];
  for(let i=1;i<=40;i++){await p.keyboard.press('Tab');
    const onde=await p.evaluate(()=>{const a=document.activeElement;
      return a===document.body||a.closest('#focus')?'':a.id||a.className||a.tagName});
    if(onde)fora.push(`${i}: ${onde}`)}
  expect(fora,'Tab fora do modo foco').toEqual([]);
  await p.keyboard.press('Escape');
  await expect(p.locator('[inert]'),'ao sair, a página volta a ser alcançável').toHaveCount(0);
});
