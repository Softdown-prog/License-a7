import { Injectable, inject, signal } from '@angular/core';
import { PortalApi } from './portal-api.service';
import type { Customer, LoginRequest, RegisterRequest } from './models';

@Injectable({providedIn:'root'})
export class AuthService {
  private api=inject(PortalApi);
  private state=signal<Customer|null>(null);
  readonly customer=this.state.asReadonly();
  private resolved=false;
  private pending:Promise<Customer|null>|null=null;
  async ensure():Promise<Customer|null>{
    if(this.resolved)return this.state();
    if(this.pending)return this.pending;
    this.pending=this.api.session().then(c=>{this.state.set(c);this.resolved=true;return c;}).finally(()=>{this.pending=null;});
    return this.pending;
  }
  async login(req:LoginRequest):Promise<void>{this.state.set(await this.api.login(req));this.resolved=true;}
  async register(req:RegisterRequest):Promise<void>{this.state.set(await this.api.register(req));this.resolved=true;}
  async logout():Promise<void>{await this.api.logout();this.state.set(null);this.resolved=true;}
  clear():void{this.state.set(null);this.resolved=false;}
}
