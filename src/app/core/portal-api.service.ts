import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { MockBackend, presentationCatalog, type StorageLike } from './mock-backend';
import type { Catalog, CheckoutRequest, CheckoutResponse, Customer, DownloadRecord, EvaluationTerms, License, LoginRequest, Order, RegisterRequest, Session, SignedDownload, TrialRequest, TrialResponse } from './models';

class MemoryStorage implements StorageLike {
  private data = new Map<string,string>();
  getItem(key:string): string|null {return this.data.get(key) ?? null;}
  setItem(key:string,value:string): void {this.data.set(key,value);}
}

@Injectable({providedIn:'root'})
export class PortalApi {
  private readonly http=inject(HttpClient);
  private readonly mock = environment.mock ? new MockBackend(this.demoStorage()) : null;
  private csrfToken: string | null = null;
  private readonly paths=environment.endpoints;
  private demoStorage(): StorageLike {
    try { const storage=window.localStorage;storage.setItem('sd-probe','1');storage.removeItem('sd-probe');return storage; }
    catch { return new MemoryStorage(); }
  }
  private endpoint(path:string): string { return environment.apiBaseUrl.replace(/\/$/,'')+path; }
  private get<T>(path:string): Promise<T> {return firstValueFrom(this.http.get<T>(this.endpoint(path),{withCredentials:true}));}
  private post<T>(path:string,body:unknown): Promise<T> {
    let headers=new HttpHeaders();if(this.csrfToken)headers=headers.set('X-CSRF-Token',this.csrfToken);
    return firstValueFrom(this.http.post<T>(this.endpoint(path),body,{withCredentials:true,headers}));
  }
  private saveSession(value:Session|null): Session|null {this.csrfToken=value?.csrfToken??null;return value;}
  async catalog():Promise<Catalog> {return environment.presentationOnly?presentationCatalog():this.mock?this.mock.catalog():this.get<Catalog>(this.paths.catalog);}
  async session():Promise<Customer|null> {
    if(this.mock)return this.saveSession(this.mock.session())?.customer??null;
    try {return this.saveSession(await this.get<Session>(this.paths.session))?.customer??null;}
    catch(e){if(e instanceof HttpErrorResponse&&e.status===401){this.saveSession(null);return null;}throw e;}
  }
  async login(req:LoginRequest):Promise<Customer> {
    const s=this.mock?this.mock.login(req):await this.post<Session>(this.paths.login,req);this.saveSession(s);return s.customer;
  }
  async register(req:RegisterRequest):Promise<Customer> {
    const s=this.mock?this.mock.register(req):await this.post<Session>(this.paths.register,req);this.saveSession(s);return s.customer;
  }
  async logout():Promise<void> {if(this.mock)this.mock.logout();else await this.post<void>(this.paths.logout,{});this.saveSession(null);}
  async checkout(req:CheckoutRequest):Promise<CheckoutResponse>{return this.mock?this.mock.checkout(req):this.post<CheckoutResponse>(this.paths.checkout,req);}
  async order(id:string):Promise<Order>{return this.mock?this.mock.order(id):this.get<Order>(this.paths.orders+'/'+encodeURIComponent(id));}
  async settleDemoOrder(id:string,approve:boolean):Promise<Order>{if(!this.mock)throw new Error('Simulação desativada.');return this.mock.settleDemoOrder(id,approve);}
  async licenses():Promise<License[]>{return this.mock?this.mock.licenses():this.get<License[]>(this.paths.licenses);}
  async downloads():Promise<DownloadRecord[]>{return this.mock?this.mock.downloads():this.get<DownloadRecord[]>(this.paths.downloads);}
  async downloadLink(id:string):Promise<SignedDownload>{return this.mock?this.mock.downloadLink(id):this.post<SignedDownload>(this.paths.downloadLink.replace(':licenseId',encodeURIComponent(id)),{});}
  async evaluationTerms():Promise<EvaluationTerms>{return this.mock?this.mock.evaluationTerms():this.get<EvaluationTerms>(this.paths.trialTerms);}
  async requestTrial(req:TrialRequest):Promise<TrialResponse>{return this.mock?this.mock.requestTrial(req):this.post<TrialResponse>(this.paths.trial,req);}
}
