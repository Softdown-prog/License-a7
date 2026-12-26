import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {NOTICE_KEY, noticeDismissed, rememberNotice} from '../src/app/core/notice-preference.ts';
import {MockBackend, presentationCatalog} from '../src/app/core/mock-backend.ts';
import {hasDownloadAccess, safeInternalPath, trustedHttpsUrl, validateSignedDownload} from '../src/app/core/security.ts';

function setup(){
  const storage=new Map();let now=Date.now();
  const backend=new MockBackend({getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},()=>now);
  return {backend,storage,advance:ms=>now+=ms};
}
const req={name:'Pessoa Teste',email:'teste@example.invalid',password:'demo-only-123'};
test('catálogo apresenta um produto integrado, nove capacidades, três planos e condições indefinidas',()=>{
  const {backend:b}=setup(),c=b.catalog();assert.equal(c.productId,'a7-suite');assert.match(c.name,/Plataforma integrada/);assert.equal(c.tools.length,9);assert.equal(new Set(c.tools.map(t=>t.id)).size,9);assert.match(c.tools.find(t=>t.id==='realtime-3d').description,/CH Unity e CH Unreal/);assert.match(c.tools.find(t=>t.id==='realtime-3d').description,/em desenvolvimento/);assert.match(c.tools.find(t=>t.id==='sdl-game-engine').description,/C\+\+20.*SDL3/);assert.match(c.tools.find(t=>t.id==='sdl-game-engine').description,/City Horizon.*Terranium/);assert.equal(c.plans.length,3);
  assert.ok(c.plans.every(p=>p.priceCents===null && p.installations===null));
  c.plans[0].priceCents=0;assert.equal(b.catalog().plans[0].priceCents,null);
});
test('cadastro e login de demonstração, sem armazenamento de senhas',()=>{
  const {backend:b,storage}=setup();const session=b.register(req);assert.equal(b.session().customer.id,session.customer.id);
  assert.ok([...storage.values()].every(value=>!value.includes(req.password)));
  assert.throws(()=>b.register(req));b.logout();assert.equal(b.session(),null);assert.throws(()=>b.licenses());
  b.login({email:req.email,password:req.password});assert.equal(b.session().customer.email,req.email);
});
test('checkout bloqueado enquanto os preços não forem definidos',()=>{
  const {backend:b}=setup();b.register(req);
  for(const planId of ['personal','commercial','subscription'])assert.throws(()=>b.checkout({productId:'a7-suite',planId,projectName:'Meu jogo'}),/Preços ainda não definidos/);
  assert.equal(b.licenses().length,0);
});
test('pedidos inexistentes ficam indisponíveis e conta isolada não acessa licença alheia',()=>{
  const {backend:b}=setup();b.login({email:'demo@softdown.test',password:'demo-2026'});
  const licenseId=b.licenses()[0].id;b.logout();b.register(req);
  assert.throws(()=>b.order('inexistente'));assert.throws(()=>b.downloadLink(licenseId));
});
test('avaliação exige aceite e versão vigente, é única e expira em 30 dias',()=>{
  const {backend:b,advance}=setup();b.register(req);
  const t=b.evaluationTerms();const trial={productId:'a7-suite',projectName:'Protótipo',acceptedTerms:true,termsVersion:t.version};
  assert.throws(()=>b.requestTrial({...trial,acceptedTerms:false}));assert.throws(()=>b.requestTrial({...trial,termsVersion:'old'}));
  const result=b.requestTrial(trial);assert.equal(result.license.tier,'trial');assert.equal(b.licenses()[0].status,'active');
  assert.throws(()=>b.requestTrial(trial));advance(30*86400000+1);assert.equal(b.licenses()[0].status,'expired');
  assert.throws(()=>b.downloadLink(result.license.id));
});
test('download mock é temporário, só para licença ativa e registra solicitação',()=>{
  const {backend:b}=setup();b.register(req);assert.throws(()=>b.downloadLink('inexistente'));
  const trial=b.requestTrial({productId:'a7-suite',projectName:'Teste',acceptedTerms:true,termsVersion:b.evaluationTerms().version});
  const download=b.downloadLink(trial.license.id);assert.ok(download.url.startsWith('blob:'));assert.equal(b.downloads().length,1);
  assert.ok(Date.parse(download.expiresAt)>Date.now());assert.ok(validateSignedDownload(download,[],true).startsWith('blob:'));
  assert.throws(()=>validateSignedDownload(download,[],false));URL.revokeObjectURL(download.url);
});
test('validação de destinos externos rejeita protocolos, credenciais, portas e hosts não autorizados',()=>{
  const host=['www.mercadopago.com.br'];
  assert.equal(trustedHttpsUrl('https://www.mercadopago.com.br/checkout',host).hostname,host[0]);
  for(const url of ['http://www.mercadopago.com.br/','javascript:alert(1)','https://www.mercadopago.com.br.evil.invalid/','https://me@www.mercadopago.com.br/','https://www.mercadopago.com.br:444/'])assert.throws(()=>trustedHttpsUrl(url,host));
  assert.throws(()=>validateSignedDownload({url:'https://www.mercadopago.com.br/abc',expiresAt:'2000-01-01'},host,false));
});
test('redirecionamento interno e acesso local à licença',()=>{
  assert.equal(safeInternalPath('/checkout/commercial?x=1'),'/checkout/commercial?x=1');
  for(const target of ['//wrong.invalid','https://wrong.invalid','/\\wrong.invalid',null])assert.equal(safeInternalPath(target),'/cliente');
  const l={status:'active',startsAt:'2026-01-01',expiresAt:null};
  assert.equal(hasDownloadAccess(l,Date.parse('2026-02-01')),true);
  assert.equal(hasDownloadAccess({...l,status:'revoked'},Date.parse('2026-02-01')),false);
});

test('apresentação pública sem checkout e com páginas institucionais',()=>{
  const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
  const routes=read('../src/app/app.routes.ts');
  assert.doesNotMatch(routes,/path:'checkout/);
  for(const path of ['demonstracoes','sobre','licenciamento','faq','contato','privacidade'])assert.ok(routes.includes("path:'"+path+"'"));
  const env=read('../src/environments/environment.ts'),prod=read('../src/environments/environment.production.ts');
  assert.match(env,/presentationOnly: true/);assert.match(prod,/presentationOnly: true/);
  assert.match(env,/softloady@gmail\.com/);assert.match(prod,/softloady@gmail\.com/);
  const api=read('../src/app/core/portal-api.service.ts');assert.match(api,/environment\.presentationOnly\?presentationCatalog\(\)/);assert.equal(presentationCatalog().productId,'a7-suite');
  const catalog=read('../src/app/pages/catalog.component.ts');assert.doesNotMatch(catalog,/Quatro ferramentas/);assert.match(catalog,/Sob consulta/);assert.doesNotMatch(catalog,/priceCents|\['\/checkout'/);
});

test('aviso de privacidade guarda somente preferência de fechamento e tolera armazenamento indisponível',()=>{
 const data=new Map();const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 assert.equal(noticeDismissed(storage),false);rememberNotice(storage);assert.equal(noticeDismissed(storage),true);
 assert.deepEqual([...data.entries()],[[NOTICE_KEY,'read']]);
 const unavailable={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 assert.equal(noticeDismissed(unavailable),false);assert.doesNotThrow(()=>rememberNotice(unavailable));
 assert.equal(noticeDismissed(null),false);assert.doesNotThrow(()=>rememberNotice(null));
 const app=readFileSync(new URL('../src/app/app.component.ts',import.meta.url),'utf8');
 assert.match(app,/<sd-cookie-notice\s*\/>/);
});


test('demonstrações públicas: seis mídias originais com hashes conferidos',()=>{
 const items=[["cena-3d-caranguejo.png","39cd84cbe5b4954fcae55d853e033a699f418789dbe0bb6e707ce3939780429f"],["cena-3d-caranguejo.mp4","09546483d6321c8ba9cb93ecd40637bc4036ddbbaa7f475563ba1a407ad4e258"],["prancha-caranguejo.png","c555f4e290158d3553719d1d8bb853f282eab9a959349d1d8389cf866d1fa7c1"],["personagem-multiangulo.mp4","8e2408773bec635b2e746bbee3d05f45027c245d6f927f4a894922a6b101d6b6"],["camera-proxima.png","f71f20b779fceda9078ec5d44065f451cd732fa75af769a2ff90e046ba64629a"],["camera-proxima.mp4","2613e7e74081e0660a6efcc9a26684a9a03cc450cf41b4282a4295d045a1aa3c"]];
 const page=readFileSync(new URL('../src/app/pages/demonstrations.component.ts',import.meta.url),'utf8');
 for(const [filename,sha] of items){const data=readFileSync(new URL('../public/demonstracoes/caranguejo/'+filename,import.meta.url));assert.equal(createHash('sha256').update(data).digest('hex'),sha);assert.ok(page.includes('/demonstracoes/caranguejo/'+filename));}
 assert.match(page,/preload="metadata"/);assert.doesNotMatch(page,/autoplay|download=/);
});

test('mundos 3D: mídias próprias e integridade do manifesto',()=>{
 const items=JSON.parse(readFileSync(new URL('../demonstracoes/mundos-3d.json',import.meta.url),'utf8'));
 const page=readFileSync(new URL('../src/app/pages/demonstrations.component.ts',import.meta.url),'utf8');
 assert.equal(items.length,10);
 assert.deepEqual(items.filter(x=>x.name.endsWith('.mp4')).map(x=>x.duration).sort((a,b)=>a-b),[13,30,30,30]);
 for(const x of items){
  assert.match(x.name,/^[a-z0-9-]+\.(mp4|jpg)$/);
  const data=readFileSync(new URL('../public/demonstracoes/mundos-3d/'+x.name,import.meta.url));
  assert.equal(data.length,x.bytes);assert.equal(createHash('sha256').update(data).digest('hex'),x.sha256);
  assert.ok(page.includes('/demonstracoes/mundos-3d/'+x.name));
 }
 assert.match(page,/Ilhas Celestes/);
 assert.match(page,/não teste de jogo interativo/);
 assert.doesNotMatch(page,/voyager|openai|comparacao|autoplay/i);
});
