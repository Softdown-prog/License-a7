import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { environment } from '../environments/environment';
import { AuthService } from './core/auth.service';
import { formatError } from './core/security';
import { CookieNoticeComponent } from './cookie-notice.component';

@Component({
  selector:'sd-root',standalone:true,imports:[RouterLink,RouterLinkActive,RouterOutlet,CookieNoticeComponent],
  template:`
    <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header class="topbar"><div class="shell nav">
      <a routerLink="/" class="brand" aria-label="Softdown, início"><span class="brandmark">A7</span><span>softdown<span class="brand-sub">LICENCIAMENTO</span></span></a>
      <nav aria-label="Principal"><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Catálogo</a><a routerLink="/demonstracoes" routerLinkActive="active">Demonstrações</a>@if(!presentationOnly){<a routerLink="/avaliacao" routerLinkActive="active">Avaliação</a><a routerLink="/cliente" routerLinkActive="active">Área do cliente</a>}<a routerLink="/sobre" routerLinkActive="active">Sobre</a><a routerLink="/licenciamento" routerLinkActive="active">Licenciamento</a><a routerLink="/faq" routerLinkActive="active">FAQ</a></nav>
      <a class="btn small secondary header-cta" routerLink="/contato">Solicitar informações</a>
      @if(!presentationOnly){<div class="nav-account">
        @if(auth.customer();as customer){<span class="user-name">{{customer.name}}</span><button class="btn small secondary" (click)="logout()" [disabled]="busy()">Sair</button>}
        @else {<a class="btn small secondary" routerLink="/entrar">Entrar</a>}
      </div>}
    </div></header>
    @if(presentationOnly){<div class="demo-banner">CATÁLOGO INSTITUCIONAL · Licenciamento sob consulta; sem pagamento online.</div>}@else if(demo){<div class="demo-banner">AMBIENTE DEMONSTRATIVO · Sem pagamento online.</div>}
    @if(error()){<div class="shell"><p class="notice error" role="alert">{{error()}}</p></div>}
    <main id="conteudo" class="shell main"><router-outlet /></main>
    <footer class="footer"><div class="shell footer-inner"><div class="footer-brand"><strong>Softdown</strong><p>A7 · Plataforma integrada para desenvolvimento de jogos.</p><span>© {{year}} Softdown</span></div><nav class="footer-col" aria-label="Plataforma"><h3>Plataforma</h3><a routerLink="/">Catálogo</a><a routerLink="/demonstracoes">Demonstrações</a>@if(!presentationOnly){<a routerLink="/avaliacao">Avaliação de 30 dias</a><a routerLink="/cliente">Minhas licenças</a>}</nav><nav class="footer-col" aria-label="Institucional"><h3>Institucional</h3><a routerLink="/sobre">Sobre</a><a routerLink="/licenciamento">Licenciamento</a><a routerLink="/faq">FAQ</a><a routerLink="/privacidade">Privacidade</a></nav><div class="footer-col"><h3>Contato</h3><a routerLink="/contato">Página de contato</a><a [href]="contactHref">{{email}}</a><p>Licenciamento sob consulta, com negociação direta.</p></div></div></footer>
    <sd-cookie-notice />
  `
})
export class AppComponent {
  readonly auth=inject(AuthService);
  private router=inject(Router);
  readonly demo=environment.mock;
  readonly presentationOnly=environment.presentationOnly;
  readonly email=environment.contactEmail;
  readonly contactHref="mailto:"+this.email+"?subject="+encodeURIComponent("Informações de licenciamento A7");
  readonly year=new Date().getFullYear();
  readonly busy=signal(false);
  readonly error=signal('');
  constructor(){if(!this.presentationOnly)void this.auth.ensure().catch(()=>{});}
  async logout():Promise<void>{
    this.busy.set(true);this.error.set('');
    try{await this.auth.logout();await this.router.navigate(['/']);}
    catch(e){this.error.set(formatError(e));}finally{this.busy.set(false);}
  }
}
