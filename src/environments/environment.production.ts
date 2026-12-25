import { endpoints, paymentHosts, type PortalEnvironment } from './environment.model';
// Configure antes do deploy real. Sem API nem domínio R2, falha de modo seguro.
export const environment: PortalEnvironment = {
  production: true, mock: false, presentationOnly: true,
  contactEmail: 'softloady@gmail.com',
  apiBaseUrl: 'https://api-license.example.invalid/api/v1',
  endpoints, paymentHosts,
  downloadHosts: ['downloads.example.invalid']
};
