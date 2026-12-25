import { Component, inject, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { PortalApi } from '../core/portal-api.service';
import type { Catalog } from '../core/models';
import { formatError } from '../core/security';

@Component({standalone:true,imports:[],template:`
<section class="hero">
  <div class="hero-copy"><p class="eyebrow"><span class="status-dot"></span> SOFTDOWN / DEVELOPER TOOLS</p>
  <h1>Seu próximo jogo.<br><em>Suas ferramentas.</em></h1>
  <p>Uma suíte de desenvolvimento de jogos para criar assets, organizar pipelines procedurais e transformar ideias em produção.</p>
  <div class="actions"><a href="#planos" class="btn primary" (click)="goPlans($event)">Explorar licenças <span aria-hidden="true">↗</span></a><a [href]="contact()" class="btn secondary">Informações comerciais</a></div>
  <p class="meta">Licenciamento por faixa · Negociação direta · Informações comerciais</p></div>
  <div class="hero-visual" aria-hidden="true"><div class="visual-top"><span>SOFTDOWN / SUITE A7</span><span class="status-dot"></span></div><div class="visual-grid"><div class="scene scene-1"><span>2D</span><div class="isometric"></div><small>ASSETS</small></div><div class="scene scene-2"><span>3D</span><div class="sphere"></div><small>GEOMETRIA</small></div><div class="scene scene-3"><span>DATA</span><div class="dataset-grid"></div><small>PROCEDURAL</small></div><div class="scene scene-4"><span>VIDEO</span><div class="timeline-graphic"><i></i><i></i><i></i></div><small>RENDER</small></div></div><div class="visual-footer"><span>01 → 04</span><span>UM PACOTE INTEGRADO</span></div></div>
</section>
@if(loading()){<section class="panel" aria-busy="true"><p>Carregando catálogo…</p></section>}
@else if(error()){<section class="panel"><p role="alert" class="notice error">{{error()}}</p><button class="btn secondary" (click)="load()">Tentar novamente</button></section>}
@else if(catalog();as data){
<section class="section"><div class="section-head"><div><p class="eyebrow">O PACOTE</p><h2>Quatro ferramentas, um fluxo.</h2><p>{{data.description}}</p></div></div><div class="tool-grid">
@for(tool of data.tools;track tool.id){<article class="panel tool-card"><p class="eyebrow">{{tool.category}}</p><h3>{{tool.name}}</h3><p>{{tool.description}}</p><span class="chip">Incluído no pacote</span></article>}
</div></section>
<section id="planos" class="section plans-section"><div class="section-head"><div><p class="eyebrow">LICENÇAS</p><h2>Escolha como você cria.</h2><p>Compare as modalidades disponíveis. Valores, prazo, instalações e condições são combinados diretamente com a Softdown.</p></div></div>
<div class="plan-grid">
@for(plan of data.plans;track plan.id){
<article class="panel plan-card" [class.featured]="plan.id==='commercial'">
  @if(plan.id==='commercial'){<span class="featured-label">PARA PROJETOS COMERCIAIS</span>}
  <h3>{{plan.name}}</h3><p class="plan-description">{{plan.description}}</p>
  <div class="price consult">Sob consulta <small>Condições mediante negociação</small></div>
  <p class="fine">Escopo, permissões e validade definidos na proposta de licenciamento.</p>
  <a class="btn block" [class.primary]="plan.id==='commercial'" [class.secondary]="plan.id!=='commercial'" [href]="contact(plan.name)">Solicitar informações <span>→</span></a>
</article>}
</div><div class="trial-strip"><div><h3>Fale sobre seu projeto.</h3><p>A Softdown atende consultas sobre licenciamento, avaliação e condições comerciais. Não há compra online nesta fase.</p></div><a [href]="contact()" class="btn secondary contact-mail">{{email}} →</a></div>
</section>}
`})
export class CatalogComponent {
  private api=inject(PortalApi);
  readonly email=environment.contactEmail;
  contact(plan?:string):string{return 'mailto:'+this.email+'?subject='+encodeURIComponent(plan?'Licenciamento A7 - '+plan:'Informações de licenciamento A7');}
  readonly catalog=signal<Catalog|null>(null);readonly loading=signal(true);readonly error=signal('');
  constructor(){void this.load();}
  async load():Promise<void>{this.loading.set(true);this.error.set('');try{this.catalog.set(await this.api.catalog());}catch(e){this.error.set(formatError(e));}finally{this.loading.set(false);}}
  goPlans(event:Event):void{event.preventDefault();document.getElementById('planos')?.scrollIntoView({behavior:'smooth'});}
}
