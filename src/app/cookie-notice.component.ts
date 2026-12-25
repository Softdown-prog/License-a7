import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { noticeDismissed, rememberNotice, type NoticeStorage } from './core/notice-preference';

@Component({
  selector:'sd-cookie-notice',standalone:true,imports:[RouterLink],
  template:`
    @if(visible()){
      <aside class="cookie-notice" aria-label="Aviso de privacidade e cookies">
        <div class="cookie-notice-copy">
          <p class="eyebrow">PRIVACIDADE E COOKIES</p>
          <h2>Sobre os dados deste portal</h2>
          <p>Esta versão não inclui cookies de publicidade ou análise no código do portal. Recursos técnicos de hospedagem podem ser utilizados. Podemos guardar somente a preferência de fechamento deste aviso no navegador.</p>
          <a routerLink="/privacidade" class="cookie-notice-link">Saiba mais sobre privacidade</a>
        </div>
        <button type="button" class="btn primary" (click)="dismiss()">Entendi</button>
      </aside>
    }
  `
})
export class CookieNoticeComponent {
  private storage:NoticeStorage|null=this.getStorage();
  readonly visible=signal(!noticeDismissed(this.storage));
  private getStorage():NoticeStorage|null {
    try { return typeof window==='undefined'?null:window.localStorage; } catch { return null; }
  }
  dismiss():void { rememberNotice(this.storage);this.visible.set(false); }
}
