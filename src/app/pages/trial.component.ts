import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AuthService } from '../core/auth.service';
import { PortalApi } from '../core/portal-api.service';
import type { Catalog, EvaluationTerms, License } from '../core/models';
import { formatError } from '../core/security';

@Component({standalone:true,imports:[RouterLink,FormsModule,DatePipe],template:`
<section class="page-intro trial-intro"><p class="eyebrow">AVALIAÇÃO GRATUITA · 30 DIAS</p><h1>Experimente antes de licenciar.</h1><p>Solicite acesso de avaliação ao pacote de ferramentas. Nenhuma cobrança é iniciada por esta solicitação.</p></section>
<div class="auth-layout"><section class="panel form-card">
@if(license();as l){<div class="notice success" role="status"><h3>Avaliação solicitada</h3><p>Status: {{l.status==='active'?'Ativa':l.status==='pending'?'Pendente':l.status}}</p>@if(l.expiresAt){<p>Validade: {{l.expiresAt|date:'dd/MM/yyyy'}}</p>}</div><a class="btn primary block" routerLink="/cliente">Consultar minha licença</a>}
@else if(loading()){<p aria-busy="true">Carregando termos vigentes…</p>}
@else if(terms();as t){
<h2>{{t.title}}</h2><p class="fine">Versão: {{t.version}}</p><ul class="terms-list">@for(text of t.clauses;track $index){<li>{{text}}</li>}</ul>
@if(auth.customer()){
<label for="trialProject">Projeto ou finalidade da avaliação</label><input id="trialProject" [(ngModel)]="projectName" maxlength="120" placeholder="Ex.: protótipo de jogo" required />
<label class="checkbox-label"><input type="checkbox" [(ngModel)]="accepted" /> <span>Li e aceito os termos de avaliação vigentes.</span></label>
<button class="btn primary block" [disabled]="busy()||!accepted||!projectName.trim()" (click)="request()">{{busy()?'Enviando…':'Solicitar avaliação'}}</button>
}@else{<p>Entre em uma conta para aceitar os termos e solicitar o teste.</p><div class="actions"><a class="btn primary" routerLink="/entrar" [queryParams]="{next:'/avaliacao'}">Entrar</a><a class="btn secondary" routerLink="/cadastro" [queryParams]="{next:'/avaliacao'}">Cadastrar</a></div>}
}
@if(error()){<p class="notice error" role="alert">{{error()}}</p><button class="btn secondary" (click)="load()" [disabled]="busy()">Recarregar termos</button>}
</section><aside class="panel side-card"><p class="eyebrow">O QUE ESTÁ INCLUÍDO</p><h2>30 dias para explorar.</h2><ul class="feature-list"><li>Avaliação sem pagamento nesta etapa.</li><li>Consulta de licença na área do cliente.</li><li>Downloads autorizados por link temporário.</li></ul><p class="fine">A autorização, o prazo e os termos efetivos são definidos pela API.</p></aside></div>
`})
export class TrialComponent {
  readonly auth=inject(AuthService);private api=inject(PortalApi);private router=inject(Router);
  readonly terms=signal<EvaluationTerms|null>(null);readonly catalog=signal<Catalog|null>(null);readonly license=signal<License|null>(null);
  readonly loading=signal(true);readonly busy=signal(false);readonly error=signal('');accepted=false;projectName='';
  constructor(){void this.load();}
  async load():Promise<void>{
    this.loading.set(true);this.error.set('');this.accepted=false;
    try{const [t,c]=await Promise.all([this.api.evaluationTerms(),this.api.catalog()]);this.terms.set(t);this.catalog.set(c);await this.auth.ensure();}
    catch(e){this.error.set(formatError(e));}finally{this.loading.set(false);}
  }
  async request():Promise<void>{
    if(!this.auth.customer()){await this.router.navigate(['/entrar'],{queryParams:{next:'/avaliacao'}});return;}
    const t=this.terms(),c=this.catalog();if(!t||!c||!this.accepted||!this.projectName.trim()||this.busy())return;
    this.busy.set(true);this.error.set('');
    try{const result=await this.api.requestTrial({productId:c.productId,projectName:this.projectName.trim(),acceptedTerms:true,termsVersion:t.version});this.license.set(result.license);}
    catch(e){this.error.set(formatError(e));}finally{this.busy.set(false);}
  }
}
