import { Component, inject, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { environment } from '../../environments/environment';
import { PortalApi } from '../core/portal-api.service';
import { AuthService } from '../core/auth.service';
import type { License, DownloadRecord, LicenseStatus } from '../core/models';
import { formatError, hasDownloadAccess, validateSignedDownload } from '../core/security';

@Component({standalone:true,imports:[DatePipe,RouterLink],template:`
<div class="page-intro customer-intro"><div><p class="eyebrow">ÁREA DO CLIENTE</p><h1>Minhas licenças</h1><p>Olá, {{auth.customer()?.name}}. Gerencie o acesso ao seu pacote Softdown.</p></div><button class="btn secondary" (click)="load()" [disabled]="loading()">Atualizar</button></div>
@if(error()){<p class="notice error" role="alert">{{error()}}</p>}
@if(notice()){<p class="notice success" role="status">{{notice()}}</p>}
<div class="metrics"><article class="panel metric"><span>Licenças</span><strong>{{licenses().length}}</strong></article><article class="panel metric"><span>Ativas</span><strong>{{activeCount()}}</strong></article><article class="panel metric"><span>Solicitações de download</span><strong>{{history().length}}</strong></article></div>
<section class="section"><div class="section-head"><div><p class="eyebrow">MEU ACESSO</p><h2>Licenças do pacote</h2></div><a class="btn secondary small" routerLink="/">Adicionar licença</a></div>
@if(loading()){<p class="panel" aria-busy="true">Consultando licenças…</p>}
@else if(licenses().length===0){<div class="panel empty"><h3>Você ainda não tem licenças.</h3><p>Escolha um plano ou solicite a avaliação de 30 dias.</p><div class="actions"><a routerLink="/" class="btn primary">Ver catálogo</a><a routerLink="/avaliacao" class="btn secondary">Avaliar</a></div></div>}
@else{<div class="license-list">@for(license of licenses();track license.id){<article class="panel license-card"><div class="license-top"><div><p class="eyebrow">{{license.tierName}}</p><h3>{{license.productName}}</h3></div><span class="status" [class.good]="canDownload(license)">{{statusLabel(license)}}</span></div>
<div class="license-info"><div><span>Chave da licença</span><div class="key-line"><code>{{license.key}}</code><button class="btn small secondary" (click)="copyKey(license.key)">Copiar</button></div></div><div><span>Instalações usadas</span><strong>{{license.usedInstallations}} / {{license.allowedInstallations}}</strong><progress [value]="license.usedInstallations" [max]="license.allowedInstallations" aria-label="Instalações usadas"></progress></div><div><span>Validade</span><strong>{{license.expiresAt?(license.expiresAt|date:'dd/MM/yyyy'):'Sem vencimento'}}</strong><small>Início: {{license.startsAt|date:'dd/MM/yyyy'}}</small></div></div>
<div class="license-actions"><p>Download liberado somente mediante solicitação de link temporário.</p><button class="btn primary" [disabled]="!!downloading() || !canDownload(license)" (click)="download(license)">{{downloading()===license.id?'Solicitando link…':'Baixar pacote'}} ↓</button></div>
</article>}</div>}
</section>
<section class="section"><div class="section-head"><div><p class="eyebrow">AUDITORIA</p><h2>Histórico de downloads</h2><p>Solicitações de links registradas pela API; não afirma conclusão da transferência.</p></div></div>
<div class="panel table-panel">@if(history().length===0){<p class="muted">Nenhuma solicitação de download registrada.</p>}@else{<div class="table-scroll"><table><thead><tr><th>Arquivo</th><th>Licença</th><th>Solicitado em</th></tr></thead><tbody>@for(row of history();track row.id){<tr><td>{{row.filename}}</td><td><code>{{row.licenseId.slice(0,8)}}…</code></td><td>{{row.requestedAt|date:'dd/MM/yyyy HH:mm'}}</td></tr>}</tbody></table></div>}</div></section>
`})
export class CustomerComponent {
  readonly auth=inject(AuthService);private api=inject(PortalApi);
  readonly licenses=signal<License[]>([]);readonly history=signal<DownloadRecord[]>([]);
  readonly activeCount=computed(()=>this.licenses().filter(l=>hasDownloadAccess(l)).length);
  readonly loading=signal(true);readonly downloading=signal<string|null>(null);readonly error=signal('');readonly notice=signal('');
  constructor(){void this.load();}
  async load():Promise<void>{this.loading.set(true);this.error.set('');try{const [licenses,history]=await Promise.all([this.api.licenses(),this.api.downloads()]);this.licenses.set(licenses);this.history.set(history);}catch(e){this.error.set(formatError(e));}finally{this.loading.set(false);}}
  canDownload(l:License):boolean{return hasDownloadAccess(l);}
  statusLabel(l:License):string{const label:Record<LicenseStatus,string>={active:'Ativa',expired:'Expirada',revoked:'Revogada',pending:'Pendente'};if(l.status==='active'&&!this.canDownload(l))return l.expiresAt&&Date.parse(l.expiresAt)<=Date.now()?'Expirada':'Ainda indisponível';return label[l.status];}
  async copyKey(key:string):Promise<void>{try{await navigator.clipboard.writeText(key);this.notice.set('Chave copiada.');}catch{this.notice.set('Selecione a chave para copiar manualmente.');}}
  async download(l:License):Promise<void>{
    if(!this.canDownload(l)||this.downloading())return;this.downloading.set(l.id);this.notice.set('');this.error.set('');
    try{const signed=await this.api.downloadLink(l.id);const url=validateSignedDownload(signed,environment.downloadHosts,environment.mock);
      const link=document.createElement('a');link.href=url;link.download=signed.filename;link.rel='noopener noreferrer';link.referrerPolicy='no-referrer';link.style.display='none';
      document.body.append(link);link.click();link.remove();
      if(environment.mock&&url.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(url),60_000);
      this.notice.set(environment.mock?'Download de demonstração solicitado.':'Link temporário solicitado. Confira os downloads do navegador.');
      try{this.history.set(await this.api.downloads());}catch{this.notice.set('Link solicitado; não foi possível atualizar o histórico.');}
    }catch(e){this.error.set(formatError(e));}finally{this.downloading.set(null);}
  }
}
