import type { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { environment } from '../environments/environment';
const clientRoutes:Routes=[
  {path:'entrar',title:'Entrar | Softdown',data:{register:false},loadComponent:()=>import('./pages/account.component').then(m=>m.AccountComponent)},
  {path:'cadastro',title:'Cadastro | Softdown',data:{register:true},loadComponent:()=>import('./pages/account.component').then(m=>m.AccountComponent)},
  {path:'cliente',title:'Minhas licenças | Softdown',canActivate:[authGuard],loadComponent:()=>import('./pages/customer.component').then(m=>m.CustomerComponent)},
  {path:'avaliacao',title:'Avaliação | Softdown',loadComponent:()=>import('./pages/trial.component').then(m=>m.TrialComponent)}
];
export const routes: Routes=[
  {path:'',title:'Catálogo | Softdown',loadComponent:()=>import('./pages/catalog.component').then(m=>m.CatalogComponent)},
  ...(!environment.presentationOnly?clientRoutes:[]),
  // Checkout e pagamento online não estão expostos, mesmo no modo demonstração.
  {path:'**',redirectTo:''}
];
