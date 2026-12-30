import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../environments/environment';
import { PortalApi } from '../core/portal-api.service';
import type { Catalog } from '../core/models';
import { formatError } from '../core/security';

@Component({standalone:true,imports:[RouterLink],template:`
<section class="hero">
  <div class="hero-copy"><p class="eyebrow"><span class="status-dot"></span> SOFTDOWN / DEVELOPER TOOLS</p>
  <h1>A7: da criação<br><em>ao jogo.</em></h1>
  <p>Uma plataforma integrada de desenvolvimento de jogos, da criação procedural de assets à construção de mundos, automação e integração com engines 3D em tempo real.</p>
  <div class="actions"><a [href]="contact()" class="btn primary">Solicitar informações <span aria-hidden="true">→</span></a><a routerLink="/demonstracoes" class="btn secondary">Ver demonstrações</a><a href="#planos" class="btn secondary" (click)="goPlans($event)">Explorar licenças</a></div>
  <p class="meta">Uma plataforma · Licenciamento sob consulta · Negociação direta</p></div>
  <div class="hero-visual"><div class="visual-top"><span>SOFTDOWN / A7 INTEGRADO</span><span class="status-dot"></span></div><figure class="hero-figure"><img src="/demonstracoes/mundos-3d/mundo-refinado.jpg" alt="Vila litorânea 3D com porto, casas, vegetação e barco, gerada com receitas do CH Blender" width="1280" height="720"><figcaption>Cena produzida com as ferramentas do A7. <a routerLink="/demonstracoes">Ver demonstrações →</a></figcaption></figure><div class="visual-footer"><span>2D → 3D</span><span>UM FLUXO INTEGRADO</span></div></div>
</section>
@if(loading()){<section class="panel" aria-busy="true"><p>Carregando catálogo…</p></section>}
@else if(error()){<section class="panel"><p role="alert" class="notice error">{{error()}}</p><button class="btn secondary" (click)="load()">Tentar novamente</button></section>}
@else if(catalog();as data){
<section class="section"><div class="section-head"><div><p class="eyebrow">A PLATAFORMA</p><h2>Um ecossistema, várias capacidades.</h2><p>{{data.description}}</p></div></div><div class="tool-grid">
@for(tool of data.tools;track tool.id){<article class="panel tool-card"><p class="eyebrow">{{tool.category}}</p><h3>{{tool.name}}</h3><p>{{tool.description}}</p>@if(demoTools.has(tool.id)){<a class="tool-demo-link" routerLink="/demonstracoes">Ver demonstração <span aria-hidden="true">→</span></a>}</article>}
</div><p class="fine">As integrações CH Unity e CH Unreal estão em evolução. Disponibilidade, compatibilidade e entregáveis de cada versão são confirmados em negociação.</p></section>
<section class="section"><div class="section-head"><div><p class="eyebrow">LICENCIAMENTO</p><h2>Como funciona o licenciamento</h2><p>As condições de uso são definidas em diálogo direto com a Softdown, de acordo com o projeto e o escopo de uso da plataforma A7.</p></div><a class="btn secondary" routerLink="/licenciamento">Processo completo →</a></div><div class="steps-grid">
@for(step of steps;track step.heading){<article class="panel step-card"><h3>{{step.heading}}</h3><p>{{step.text}}</p></article>}
</div></section>
<section id="planos" class="section plans-section"><div class="section-head"><div><p class="eyebrow">LICENÇAS</p><h2>Escolha como você cria.</h2><p>Compare as modalidades disponíveis. Valores, prazo, instalações e condições são combinados diretamente com a Softdown.</p></div></div>
<div class="plan-grid">
@for(plan of data.plans;track plan.id){
<article class="panel plan-card" [class.featured]="plan.id==='commercial'">
  @if(plan.id==='commercial'){<span class="featured-label">PARA PROJETOS COMERCIAIS</span>}
  <h3>{{plan.name}}</h3><p class="plan-description">{{plan.description}}</p>
  <div class="price consult">Sob consulta <small>Condições mediante negociação</small></div>
  <ul class="feature-list">@for(feature of plan.features;track feature){<li>{{feature}}</li>}</ul>
  <p class="fine">Escopo, permissões e validade definidos na proposta de licenciamento.</p>
  <a class="btn block" [class.primary]="plan.id==='commercial'" [class.secondary]="plan.id!=='commercial'" [href]="contact(plan.name)">Solicitar informações <span>→</span></a>
</article>}
</div><div class="trial-strip"><div><h3>Fale sobre seu projeto.</h3><p>A Softdown atende consultas sobre licenciamento, avaliação e condições comerciais. Não há compra online nesta fase.</p></div><a [href]="contact()" class="btn secondary contact-mail">{{email}} →</a></div>
</section>}
`})
export class CatalogComponent {
  private api=inject(PortalApi);
  readonly email=environment.contactEmail;
  readonly demoTools=new Set(['ch-blender','world-building']);
  readonly steps=[
    {heading:'1. Apresente sua necessidade',text:'Entre em contato informando o tipo de projeto, as capacidades de interesse, a finalidade do uso e o ambiente em que pretende utilizá-las.'},
    {heading:'2. Definição do escopo',text:'A proposta poderá estabelecer a modalidade de licença, os componentes abrangidos, limites de instalação, finalidade, prazo, condições de atualização e remuneração.'},
    {heading:'3. Formalização',text:'As permissões de uso, distribuição e exploração comercial serão descritas no instrumento acordado pelas partes.'},
    {heading:'4. Entrega e acesso',text:'A forma de disponibilização das versões, identificação da licença e acesso aos arquivos será combinada na contratação.'}
  ];
  contact(plan?:string):string{return 'mailto:'+this.email+'?subject='+encodeURIComponent(plan?'Licenciamento A7 - '+plan:'Informações de licenciamento A7');}
  readonly catalog=signal<Catalog|null>(null);readonly loading=signal(true);readonly error=signal('');
  constructor(){void this.load();}
  async load():Promise<void>{this.loading.set(true);this.error.set('');try{this.catalog.set(await this.api.catalog());}catch(e){this.error.set(formatError(e));}finally{this.loading.set(false);}}
  goPlans(event:Event):void{event.preventDefault();document.getElementById('planos')?.scrollIntoView({behavior:'smooth'});}
}
