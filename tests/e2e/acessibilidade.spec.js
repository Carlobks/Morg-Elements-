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
