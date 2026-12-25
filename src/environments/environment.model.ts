export interface PortalEnvironment {
  production: boolean;
  mock: boolean;
  presentationOnly: boolean;
  contactEmail: string;
  apiBaseUrl: string;
  endpoints: {
    catalog: string; login: string; register: string; session: string; logout: string;
    checkout: string; orders: string; licenses: string; downloadLink: string;
    downloads: string; trialTerms: string; trial: string;
  };
  paymentHosts: readonly string[];
  downloadHosts: readonly string[];
}

export const endpoints: PortalEnvironment['endpoints'] = {
  catalog: '/catalog', login: '/auth/login', register: '/auth/register',
  session: '/auth/session', logout: '/auth/logout',
  checkout: '/payments/checkout', orders: '/payments/orders',
  licenses: '/me/licenses', downloadLink: '/me/licenses/:licenseId/download-link',
  downloads: '/me/downloads', trialTerms: '/evaluation/terms', trial: '/evaluation/request'
};
export const paymentHosts = [
  'www.mercadopago.com.br', 'mercadopago.com.br',
  'sandbox.mercadopago.com.br', 'www.mercadopago.com', 'mercadopago.com'
] as const;
