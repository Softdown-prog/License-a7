import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PortalApi } from '../core/portal-api.service';
import type { Catalog } from '../core/models';
import { formatError } from '../core/security';

@Component({standalone:true,imports:[RouterLink,CurrencyPipe],template:`
<section class="hero">
  <div class="hero-copy"><p class="eyebrow"><span class="status-dot"></span> SOFTDOWN / DEVELOPER TOOLS</p>
  <h1>Seu próximo jogo.<br><em>Suas ferramentas.</em></h1>
  <p>Uma suíte de desenvolvimento de jogos para criar assets, organizar pipelines procedurais e transformar ideias em produção.</p>
  <div class="actions"><a href="#planos" class="btn primary" (click)="goPlans($event)">Explorar licenças <span aria-hidden="true">↗</span></a><a routerLink="/avaliacao" class="btn secondary">Avaliar por 30 dias</a></div>
  <p class="meta">Licenciamento por faixa · Downloads protegidos · Área do cliente</p></div>
  <div class="hero-visual" aria-hidden="true"><div class="visual-top"><span>SOFTDOWN / SUITE A7</span><span class="status-dot"></span></div><div class="visual-grid"><div class="scene scene-1"><span>2D</span><div class="isometric"></div><small>ASSETS</small></div><div class="scene scene-2"><span>3D</span><div class="sphere"></div><small>GEOMETRIA</small></div><div class="scene scene-3"><span>DATA</span><div class="dataset-grid"></div><small>PROCEDURAL</small></div><div class="scene scene-4"><span>VIDEO</span><div class="timeline-graphic"><i></i><i></i><i></i></div><small>RENDER</small></div></div><div class="visual-footer"><span>01 → 04</span><span>UM PACOTE INTEGRADO</span></div></div>
</section>
@if(loading()){<section class="panel" aria-busy="true"><p>Carregando catálogo…</p></section>}
@else if(error()){<section class="panel"><p role="alert" class="notice error">{{error()}}</p><button class="btn secondary" (click)="load()">Tentar novamente</button></section>}
@else if(catalog();as data){
<section class="section"><div class="section-head"><div><p class="eyebrow">O PACOTE</p><h2>Quatro ferramentas, um fluxo.</h2><p>{{data.description}}</p></div></div><div class="tool-grid">
@for(tool of data.tools;track tool.id){<article class="panel tool-card"><p class="eyebrow">{{tool.category}}</p><h3>{{tool.name}}</h3><p>{{tool.description}}</p><span class="chip">Incluído no pacote</span></article>}
</div></section>
<section id="planos" class="section plans-section"><div class="section-head"><div><p class="eyebrow">LICENÇAS</p><h2>Escolha como você cria.</h2><p>Compare as faixas disponíveis. O preço final e a elegibilidade são confirmados pela API.</p></div></div>
<div class="plan-grid">
@for(plan of data.plans;track plan.id){
<article class="panel plan-card" [class.featured]="plan.id==='commercial'">
  @if(plan.id==='commercial'){<span class="featured-label">PARA PROJETOS COMERCIAIS</span>}
  <h3>{{plan.name}}</h3><p class="plan-description">{{plan.description}}</p>
  <div class="price">{{plan.priceCents/100 | currency:plan.currency:'symbol':'1.2-2'}} <small>{{plan.billing==='month'?'/ mês':'pagamento único'}}</small></div>
  <ul class="feature-list">@for(feature of plan.features;track feature){<li>{{feature}}</li>}</ul><p class="fine">{{plan.durationLabel}}</p>
  <a class="btn block" [class.primary]="plan.id==='commercial'" [class.secondary]="plan.id!=='commercial'" [routerLink]="['/checkout',plan.id]">Escolher licença <span>→</span></a>
</article>}
</div><div class="trial-strip"><div><h3>Quer testar primeiro?</h3><p>Solicite avaliação gratuita de 30 dias, sem cobrança nesta etapa.</p></div><a routerLink="/avaliacao" class="btn secondary">Solicitar avaliação →</a></div>
</section>}
`})
export class CatalogComponent {
  private api=inject(PortalApi);
  readonly catalog=signal<Catalog|null>(null);readonly loading=signal(true);readonly error=signal('');
  constructor(){void this.load();}
  async load():Promise<void>{this.loading.set(true);this.error.set('');try{this.catalog.set(await this.api.catalog());}catch(e){this.error.set(formatError(e));}finally{this.loading.set(false);}}
  goPlans(event:Event):void{event.preventDefault();document.getElementById('planos')?.scrollIntoView({behavior:'smooth'});}
}
