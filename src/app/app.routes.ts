import type { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { environment } from '../environments/environment';
export const routes: Routes=[
  {path:'',title:'Catálogo | Softdown',loadComponent:()=>import('./pages/catalog.component').then(m=>m.CatalogComponent)},
  {path:'entrar',title:'Entrar | Softdown',data:{register:false},loadComponent:()=>import('./pages/account.component').then(m=>m.AccountComponent)},
  {path:'cadastro',title:'Cadastro | Softdown',data:{register:true},loadComponent:()=>import('./pages/account.component').then(m=>m.AccountComponent)},
  ...(environment.mock?[{path:'checkout/simulacao/:id',title:'Simulação | Softdown',canActivate:[authGuard],loadComponent:()=>import('./pages/checkout.component').then(m=>m.DemoPaymentComponent)}]:[]),
  {path:'checkout/retorno',title:'Status do pagamento | Softdown',canActivate:[authGuard],loadComponent:()=>import('./pages/checkout.component').then(m=>m.PaymentReturnComponent)},
  {path:'checkout/:planId',title:'Checkout | Softdown',canActivate:[authGuard],loadComponent:()=>import('./pages/checkout.component').then(m=>m.CheckoutComponent)},
  {path:'cliente',title:'Minhas licenças | Softdown',canActivate:[authGuard],loadComponent:()=>import('./pages/customer.component').then(m=>m.CustomerComponent)},
  {path:'avaliacao',title:'Avaliação | Softdown',loadComponent:()=>import('./pages/trial.component').then(m=>m.TrialComponent)},
  {path:'**',redirectTo:''}
];
