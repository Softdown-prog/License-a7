import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { environment } from '../../environments/environment';
import { formatError, safeInternalPath } from '../core/security';

@Component({standalone:true,imports:[ReactiveFormsModule,RouterLink],template:`
<div class="page-intro"><p class="eyebrow">CONTA SOFTDOWN</p><h1>{{register?'Crie sua conta':'Bem-vindo de volta'}}</h1><p>{{register?'Seu acesso às licenças e avaliações em um único lugar.':'Entre para consultar suas licenças e continuar.'}}</p></div>
<div class="auth-layout"><section class="panel form-card">
<form [formGroup]="form" (ngSubmit)="submit()">
@if(register){<label for="name">Nome completo</label><input id="name" autocomplete="name" formControlName="name" required placeholder="Seu nome" />}
<label for="email">E-mail</label><input id="email" type="email" autocomplete="email" formControlName="email" required placeholder="voce@exemplo.com"/>
<label for="password">Senha</label><input id="password" type="password" [autocomplete]="register?'new-password':'current-password'" formControlName="password" required minlength="8" placeholder="Mínimo de 8 caracteres"/>
@if(form.invalid && form.touched){<p class="fine">Preencha os campos corretamente.</p>}
@if(error()){<p class="notice error" role="alert">{{error()}}</p>}
<button class="btn primary block" type="submit" [disabled]="busy()">{{busy()?'Aguarde…':register?'Criar conta':'Entrar'}}</button>
</form>
@if(demo&&!register){<button class="btn secondary block demo-button" (click)="demoLogin()" [disabled]="busy()">Entrar com conta de demonstração</button>}
<p class="form-switch">{{register?'Já tem conta?':'Ainda não tem uma conta?'}} <a [routerLink]="register?'/entrar':'/cadastro'" [queryParams]="{next:next}">{{register?'Entrar':'Cadastrar-se'}}</a></p>
</section><aside class="panel side-card"><p class="eyebrow">SUA ÁREA</p><h2>Controle do começo ao download.</h2><ul class="feature-list"><li>Acompanhe licenças ativas e prazos.</li><li>Consulte suas instalações e chaves.</li><li>Solicite links temporários de download.</li></ul>@if(demo){<p class="notice">Modo demonstração: nenhuma senha é armazenada ou verificada; use dados fictícios.</p>}</aside></div>
`})
export class AccountComponent {
  private route=inject(ActivatedRoute);private router=inject(Router);private auth=inject(AuthService);private fb=inject(FormBuilder).nonNullable;
  readonly register=this.route.snapshot.data['register']===true;
  readonly demo=environment.mock;
  readonly next=safeInternalPath(this.route.snapshot.queryParamMap.get('next'));
  readonly error=signal('');readonly busy=signal(false);
  readonly form=this.fb.group({name:['',this.register?[Validators.required,Validators.minLength(2)]:[]],email:['',[Validators.required,Validators.email]],password:['',[Validators.required,Validators.minLength(8)]]});
  async submit():Promise<void>{
    if(this.form.invalid){this.form.markAllAsTouched();return;}
    this.error.set('');this.busy.set(true);
    try{const {name,email,password}=this.form.getRawValue();if(this.register)await this.auth.register({name,email,password});else await this.auth.login({email,password});this.form.controls.password.reset();await this.router.navigateByUrl(this.next);}
    catch(e){this.error.set(formatError(e));}finally{this.busy.set(false);}
  }
  async demoLogin():Promise<void>{this.form.patchValue({email:'demo@softdown.test',password:'demo-2026'});await this.submit();}
}
