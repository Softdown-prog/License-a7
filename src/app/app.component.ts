import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { environment } from '../environments/environment';
import { AuthService } from './core/auth.service';
import { formatError } from './core/security';

@Component({
  selector:'sd-root',standalone:true,imports:[RouterLink,RouterLinkActive,RouterOutlet],
  template:`
    <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header class="topbar"><div class="shell nav">
      <a routerLink="/" class="brand" aria-label="Softdown, início"><span class="brandmark">A7</span><span>softdown<span class="brand-sub">LICENCIAMENTO</span></span></a>
      <nav aria-label="Principal"><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Catálogo</a><a routerLink="/avaliacao" routerLinkActive="active">Avaliação</a><a routerLink="/cliente" routerLinkActive="active">Área do cliente</a></nav>
      <div class="nav-account">
        @if(auth.customer();as customer){<span class="user-name">{{customer.name}}</span><button class="btn small secondary" (click)="logout()" [disabled]="busy()">Sair</button>}
        @else {<a class="btn small secondary" routerLink="/entrar">Entrar</a>}
      </div>
    </div></header>
    @if(demo){<div class="demo-banner">AMBIENTE DE DEMONSTRAÇÃO · Preços, pagamentos e licenças são simulados. Não use credenciais reais.</div>}
    @if(error()){<div class="shell"><p class="notice error" role="alert">{{error()}}</p></div>}
    <main id="conteudo" class="shell main"><router-outlet /></main>
    <footer class="footer"><div class="shell footer-inner"><div><strong>Softdown</strong><p>Ferramentas para quem constrói jogos.</p></div><div class="footer-links"><a routerLink="/">Catálogo</a><a routerLink="/avaliacao">Avaliação de 30 dias</a><a routerLink="/cliente">Minhas licenças</a></div><span>© {{year}} Softdown</span></div></footer>
  `
})
export class AppComponent {
  readonly auth=inject(AuthService);
  private router=inject(Router);
  readonly demo=environment.mock;
  readonly year=new Date().getFullYear();
  readonly busy=signal(false);
  readonly error=signal('');
  constructor(){void this.auth.ensure().catch(()=>{});}
  async logout():Promise<void>{
    this.busy.set(true);this.error.set('');
    try{await this.auth.logout();await this.router.navigate(['/']);}
    catch(e){this.error.set(formatError(e));}finally{this.busy.set(false);}
  }
}
