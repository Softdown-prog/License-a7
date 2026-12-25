import { endpoints, paymentHosts, type PortalEnvironment } from './environment.model';
export const environment: PortalEnvironment = {
  production: false, mock: true, apiBaseUrl: 'http://localhost:3000/api/v1',
  endpoints, paymentHosts, downloadHosts: []
};
