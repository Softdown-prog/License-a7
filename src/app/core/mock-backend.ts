import type { Catalog, CheckoutRequest, CheckoutResponse, Customer, DownloadRecord, EvaluationTerms, License, LoginRequest, Order, RegisterRequest, Session, SignedDownload, TrialRequest, TrialResponse } from './models';

interface StoredOrder extends Order { customerId: string; productId: string; projectName?: string; }
interface DemoData { customers: Customer[]; sessionId: string | null; licenses: Record<string, License[]>; downloads: Record<string, DownloadRecord[]>; orders: StoredOrder[]; }
export interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void; }
const KEY = 'softdown-license-demo-v1';
const MS_DAY = 86_400_000;
const product: Catalog = {
  productId: 'a7-suite', name: 'A7 — Plataforma integrada de desenvolvimento de jogos',
  description: 'Um único ecossistema Softdown que reúne criação procedural, produção de assets, desenvolvimento de mundos, motor de jogos C++20, dados, automação, integração 3D e produção audiovisual. As capacidades e versões disponíveis são confirmadas na proposta.',
  tools: [
    {id:'asset-forge',name:'Criação procedural e assets',category:'01 / CRIAÇÃO 2D',description:'Asset Forge 2D, Visitor Forge e Volume Engine: composição de formas, materiais e receitas para produção de recursos visuais.'},
    {id:'ch-blender',name:'Personagens e pipeline 3D',category:'02 / MODELAGEM E RENDER',description:'CH Blender e Character Studio: organização de cenas, personagens, renderização e preparação de sprites.'},
    {id:'world-building',name:'Construção de mundos',category:'03 / MAPAS E AMBIENTES',description:'Map Forge, Building Composer e ferramentas de terreno para compor ambientes e organizar recursos de jogos.'},
    {id:'realtime-3d',name:'3D em tempo real',category:'04 / INTEGRAÇÕES EM ANDAMENTO',description:'CH Unity e CH Unreal: conexão do A7 às respectivas engines 3D, com integração e demonstrações em tempo real em desenvolvimento.'},
    {id:'dataset-forge',name:'Dados e aprendizagem',category:'05 / DATASETS',description:'A7 Dataset Forge: preparação, geração parametrizada e validação de amostras para experimentos de aprendizagem e produção de assets.'},
    {id:'a7-operator',name:'Automação e execução',category:'06 / AGENTES E QA',description:'A7 Operator e Solaris Code: organização de tarefas, execução assistida, validação, diagnóstico e recuperação de processos.'},
    {id:'softvideo',name:'Produção audiovisual',category:'07 / VÍDEO E ÁUDIO',description:'SoftVideo: montagem de clipes, captura, renderização e apoio à apresentação dos resultados de desenvolvimento.'},
    {id:'sdl-game-engine',name:'Motor de jogos SDL3 / C++20',category:'08 / MOTOR NATIVO',description:'Motor de jogos desenvolvido do zero pela Softdown em C++20 sobre a biblioteca SDL3, com código de renderização e sistemas reutilizáveis. Base utilizada no desenvolvimento de City Horizon e na fase nativa de Terranium.'},
    {id:'infrastructure',name:'Infraestrutura de desenvolvimento',category:'09 / FLUXO DE TRABALHO',description:'Recursos de painel, Data Library, utilitários técnicos e organização de processos para apoiar o fluxo integrado.'}
  ],
  plans: [
    {id:'personal',name:'Pessoal',description:'Experimentos, estudo e projetos pessoais não comerciais.',priceCents:null,currency:'BRL',billing:'once',installations:null,durationLabel:'Condições sob consulta',features:['Finalidade pessoal e não comercial','Análise de escopo sem compromisso','Proposta com condições definidas em negociação','Formalização por instrumento próprio']},
    {id:'commercial',name:'Comercial por projeto',description:'Para licenciar um projeto comercial identificado.',priceCents:null,currency:'BRL',billing:'once',installations:null,durationLabel:'Condições sob consulta',features:['Licença vinculada a um projeto comercial identificado','Análise de escopo sem compromisso','Proposta com condições definidas em negociação','Formalização por instrumento próprio']},
    {id:'subscription',name:'Assinatura',description:'Para quem precisa utilizar o pacote de forma recorrente.',priceCents:null,currency:'BRL',billing:'month',installations:null,durationLabel:'Condições sob consulta',features:['Uso recorrente do pacote','Análise de escopo sem compromisso','Proposta com condições definidas em negociação','Formalização por instrumento próprio']}
  ]
};
const terms: EvaluationTerms = {version:'demo-1',title:'Termos de avaliação — demonstração',clauses:[
  'O acesso simulado tem duração de 30 dias a partir da ativação.',
  'A avaliação é destinada a testes internos; não concede uso comercial nem redistribuição.',
  'Este ambiente de demonstração não fornece os binários reais e não celebra um contrato comercial.',
  'Os termos definitivos, a elegibilidade e a validação serão fornecidos pelo servidor.'
]};
const copy = <T>(value: T): T => structuredClone(value);
export const presentationCatalog = (): Catalog => copy(product);
const newid = () => crypto.randomUUID();
const iso = (time: number) => new Date(time).toISOString();
const empty = (): DemoData => ({customers:[],sessionId:null,licenses:{},downloads:{},orders:[]});
export class MockBackend {
  private readonly storage: StorageLike;
  private readonly clock: () => number;
  constructor(storage: StorageLike, clock: () => number = Date.now) { this.storage=storage; this.clock=clock; }
  private read(): DemoData { try { const raw=this.storage.getItem(KEY); return raw ? JSON.parse(raw) as DemoData : empty(); } catch { return empty(); } }
  private write(data: DemoData): void { this.storage.setItem(KEY, JSON.stringify(data)); }
  private customer(data: DemoData): Customer { const c=data.customers.find(x=>x.id===data.sessionId); if (!c) throw new Error('Entre na sua conta de demonstração.'); return c; }
  private sessionOf(customer: Customer): Session { return {customer:copy(customer),csrfToken:'demo-token'}; }
  catalog(): Catalog { return presentationCatalog(); }
  evaluationTerms(): EvaluationTerms { return copy(terms); }
  session(): Session | null { const d=this.read(); const u=d.customers.find(c=>c.id===d.sessionId); return u ? this.sessionOf(u) : null; }
  login(req: LoginRequest): Session {
    const d=this.read(); const email=req.email.trim().toLowerCase(); let c=d.customers.find(x=>x.email===email);
    if (!req.password || req.password.length<8) throw new Error('A senha de demonstração deve ter pelo menos 8 caracteres.');
    if (!c && email==='demo@softdown.test') {
      c={id:newid(),name:'Cliente de demonstração',email};d.customers.push(c);
      d.licenses[c.id]=[this.makeLicense('commercial',this.clock())];
    }
    if (!c) throw new Error('Conta de demonstração não encontrada. Cadastre-se primeiro.');
    // No mock, a senha não é armazenada nem verificada. Nunca é autenticação real.
    d.sessionId=c.id; this.write(d); return this.sessionOf(c);
  }
  register(req: RegisterRequest): Session {
    const d=this.read(); const email=req.email.trim().toLowerCase();
    if (!req.name.trim() || !email.includes('@') || req.password.length<8) throw new Error('Verifique os dados do cadastro.');
    if (d.customers.some(x=>x.email===email)) throw new Error('Já existe uma conta de demonstração com esse e-mail.');
    const c={id:newid(),name:req.name.trim(),email};d.customers.push(c);d.sessionId=c.id;
    this.write(d);return this.sessionOf(c);
  }
  logout(): void { const d=this.read();d.sessionId=null;this.write(d); }
  checkout(req: CheckoutRequest): CheckoutResponse {
    const d=this.read();const c=this.customer(d);
    if (req.productId!==product.productId || !product.plans.some(p=>p.id===req.planId)) throw new Error('Plano inválido.');
    const plan=product.plans.find(p=>p.id===req.planId);
    if (!plan || plan.priceCents===null) throw new Error('Preços ainda não definidos. Licenciamento sob consulta.');
    if (req.planId==='commercial' && !req.projectName?.trim()) throw new Error('Informe o nome do projeto comercial.');
    const order: StoredOrder={id:newid(),customerId:c.id,productId:req.productId,planId:req.planId,status:'pending',projectName:req.projectName};
    d.orders.push(order);this.write(d);
    return {orderId:order.id,checkoutUrl:'/checkout/simulacao/'+encodeURIComponent(order.id)};
  }
  order(id: string): Order { const d=this.read();const c=this.customer(d);const o=d.orders.find(x=>x.id===id && x.customerId===c.id);if(!o)throw new Error('Pedido não encontrado.');return {id:o.id,status:o.status,planId:o.planId}; }
  settleDemoOrder(id: string, approve: boolean): Order {
    const d=this.read();const c=this.customer(d);const o=d.orders.find(x=>x.id===id && x.customerId===c.id);
    if(!o)throw new Error('Pedido não encontrado.');
    if(o.status==='pending'){
      o.status=approve?'approved':'cancelled';
      if(approve)(d.licenses[c.id]??=[]).push(this.makeLicense(o.planId,this.clock()));
      this.write(d);
    }
    return {id:o.id,status:o.status,planId:o.planId};
  }
  private makeLicense(tier: License['tier'], now: number): License {
    const plan=product.plans.find(p=>p.id===tier);return {
      id:newid(),productId:product.productId,productName:product.name,tier,tierName:plan?.name??'Avaliação 30 dias',
      key:'DEMO-'+newid().slice(0,8).toUpperCase(),usedInstallations:0,allowedInstallations:plan?.installations??1,
      startsAt:iso(now),expiresAt:tier==='trial'||tier==='subscription'?iso(now+30*MS_DAY):null,status:'active'
    };
  }
  licenses(): License[] {
    const d=this.read();const c=this.customer(d);
    return copy((d.licenses[c.id]??[]).map(l=> l.status==='active' && l.expiresAt && Date.parse(l.expiresAt)<=this.clock()?{...l,status:'expired' as const}:l));
  }
  downloads(): DownloadRecord[] { const d=this.read();const c=this.customer(d);return copy(d.downloads[c.id]??[]); }
  downloadLink(id: string): SignedDownload {
    const d=this.read();const c=this.customer(d);
    const l=this.licenses().find(x=>x.id===id);
    if(!l||l.status!=='active'||Date.parse(l.startsAt)>this.clock())throw new Error('Licença sem acesso a downloads.');
    const filename='softdown-demonstracao.txt';
    const url=URL.createObjectURL(new Blob(['Arquivo de demonstração Softdown. Não contém as ferramentas reais.\n'],{type:'text/plain;charset=utf-8'}));
    (d.downloads[c.id]??=[]).unshift({id:newid(),licenseId:id,filename,requestedAt:iso(this.clock())});
    this.write(d);
    return {url,filename,expiresAt:iso(this.clock()+60_000)};
  }
  requestTrial(req: TrialRequest): TrialResponse {
    const d=this.read();const c=this.customer(d);
    if (!req.acceptedTerms||req.termsVersion!==terms.version||req.productId!==product.productId||!req.projectName.trim()) throw new Error('Aceite os termos vigentes e informe o projeto.');
    if((d.licenses[c.id]??[]).some(x=>x.tier==='trial'))throw new Error('Esta conta já solicitou uma avaliação.');
    const license=this.makeLicense('trial',this.clock());(d.licenses[c.id]??=[]).push(license);this.write(d);return {license:copy(license)};
  }
}
