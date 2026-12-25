import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { environment } from '../../environments/environment';
import { PortalApi } from '../core/portal-api.service';
import type { Catalog, Order, Plan } from '../core/models';
import { formatError, trustedHttpsUrl, safeInternalPath } from '../core/security';

@Component({standalone:true,imports:[FormsModule,RouterLink,CurrencyPipe],template:`
<div class="page-intro"><a routerLink="/" class="back-link">← Catálogo</a><p class="eyebrow">CHECKOUT</p><h1>Revise sua licença</h1><p>O pagamento será iniciado em ambiente autorizado. Nenhum dado de cartão é coletado por este portal.</p></div>
@if(loading()){<p class="panel" aria-busy="true">Carregando plano…</p>}
@else if(plan();as p){<div class="auth-layout">
  <section class="panel form-card"><p class="eyebrow">PACOTE A7</p><h2>{{p.name}}</h2><p>{{p.description}}</p><ul class="feature-list">@for(f of p.features;track f){<li>{{f}}</li>}</ul>
  @if(p.id==='commercial'){<label for="projectName">Nome do projeto comercial</label><input id="projectName" [(ngModel)]="projectName" maxlength="120" placeholder="Nome do seu jogo" required />}
  <p class="fine">O servidor valida o plano, preço e termos aplicáveis antes de gerar o pedido.</p>
  @if(error()){<p class="notice error" role="alert">{{error()}}</p>}
  <button class="btn primary block" [disabled]="busy() || p.priceCents===null || (p.id==='commercial' && !projectName.trim())" (click)="checkout()">{{busy()?'Criando pedido…':demo?'Iniciar pagamento simulado':'Pagar com Mercado Pago'}} →</button>
  @if(demo){<p class="fine">Demonstração: o pagamento não é cobrado.</p>}</section>
  <aside class="panel side-card"><p class="eyebrow">RESUMO</p><h3>{{p.name}}</h3><p>{{p.durationLabel}}</p><div class="summary-price"><span>Total</span><strong>{{p.priceCents===null?'Sob consulta':(p.priceCents/100 | currency:p.currency:'symbol':'1.2-2')}}</strong></div><p class="fine">{{p.billing==='month'?'Valor por mês.':'Pagamento único conforme plano.'}} A licença só é liberada após confirmação pelo servidor.</p></aside>
</div>}@else{<p role="alert" class="notice error">{{error()||'Plano não encontrado.'}}</p><a routerLink="/" class="btn secondary">Voltar ao catálogo</a>}
`})
export class CheckoutComponent {
  private api=inject(PortalApi);private route=inject(ActivatedRoute);private router=inject(Router);
  readonly loading=signal(true);readonly busy=signal(false);readonly error=signal('');readonly plan=signal<Plan|null>(null);
  readonly catalog=signal<Catalog|null>(null);readonly demo=environment.mock;projectName='';
  constructor(){void this.load();}
  async load():Promise<void>{try{const data=await this.api.catalog();this.catalog.set(data);this.plan.set(data.plans.find(p=>p.id===this.route.snapshot.paramMap.get('planId'))??null);}catch(e){this.error.set(formatError(e));}finally{this.loading.set(false);}}
  async checkout():Promise<void>{
    const plan=this.plan(),catalog=this.catalog();if(!plan||!catalog||plan.priceCents===null||this.busy())return;
    this.busy.set(true);this.error.set('');
    try{const response=await this.api.checkout({productId:catalog.productId,planId:plan.id,...(plan.id==='commercial'?{projectName:this.projectName.trim()}: {})});
      if(this.demo){const target=safeInternalPath(response.checkoutUrl,'/');if(!target.startsWith('/checkout/simulacao/'))throw new Error('Destino de simulação inválido.');await this.router.navigateByUrl(target);}
      else window.location.assign(trustedHttpsUrl(response.checkoutUrl,environment.paymentHosts).href);
    }catch(e){this.error.set(formatError(e));}finally{this.busy.set(false);}
  }
}

@Component({standalone:true,imports:[RouterLink],template:`
<div class="page-intro"><p class="eyebrow">DEMONSTRAÇÃO</p><h1>Simular pagamento</h1><p>Esta tela representa um retorno de pagamento fictício. Nenhuma cobrança real.</p></div>
<section class="panel form-card">
@if(order();as o){<p>Pedido: <code>{{o.id}}</code></p><p>Estado: <strong>{{o.status}}</strong></p>
@if(o.status==='pending'){<div class="actions"><button class="btn primary" [disabled]="busy()" (click)="settle(true)">Simular aprovação</button><button class="btn secondary" [disabled]="busy()" (click)="settle(false)">Cancelar</button></div>}
@else{<a routerLink="/cliente" class="btn primary">Ir para a área do cliente</a>}}
@else if(!error()){<p>Carregando pedido…</p>}
@if(error()){<p class="notice error" role="alert">{{error()}}</p>}
</section>
`})
export class DemoPaymentComponent{
  private api=inject(PortalApi);private route=inject(ActivatedRoute);
  readonly order=signal<Order|null>(null);readonly error=signal('');readonly busy=signal(false);
  private id=this.route.snapshot.paramMap.get('id')??'';
  constructor(){if(!environment.mock){this.error.set('Simulação desativada.');}else void this.load();}
  async load():Promise<void>{try{this.order.set(await this.api.order(this.id));}catch(e){this.error.set(formatError(e));}}
  async settle(approve:boolean):Promise<void>{this.busy.set(true);this.error.set('');try{this.order.set(await this.api.settleDemoOrder(this.id,approve));}catch(e){this.error.set(formatError(e));}finally{this.busy.set(false);}}
}

@Component({standalone:true,imports:[RouterLink],template:`
<div class="page-intro"><p class="eyebrow">PAGAMENTO</p><h1>Acompanhe seu pedido</h1><p>O servidor confirma o resultado; parâmetros do retorno não liberam a licença.</p></div>
<section class="panel form-card">
@if(order();as o){<p>Pedido: <code>{{o.id}}</code></p><p class="notice">{{label(o.status)}}</p>}
@else if(!error()){<p aria-busy="true">Aguardando confirmação…</p>}
@if(error()){<p class="notice error" role="alert">{{error()}}</p>}
<div class="actions"><button class="btn secondary" (click)="load()" [disabled]="busy()">Atualizar status</button><a routerLink="/cliente" class="btn primary">Minhas licenças</a></div>
</section>
`})
export class PaymentReturnComponent{
  private api=inject(PortalApi);private route=inject(ActivatedRoute);
  readonly order=signal<Order|null>(null);readonly error=signal('');readonly busy=signal(false);
  private orderId=this.route.snapshot.queryParamMap.get('orderId')??'';
  constructor(){void this.load();}
  label(status:Order['status']):string {return {approved:'Pagamento confirmado pelo servidor.',pending:'Pagamento pendente de confirmação.',cancelled:'Pedido cancelado.',failed:'Pagamento não aprovado.'}[status];}
  async load():Promise<void>{this.error.set('');if(!this.orderId){this.error.set('Não foi informado um pedido. Consulte suas licenças.');return;}this.busy.set(true);try{this.order.set(await this.api.order(this.orderId));}catch(e){this.error.set(formatError(e));}finally{this.busy.set(false);}}
}
