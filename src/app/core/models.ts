export type PlanId = 'personal' | 'commercial' | 'subscription';
export type LicenseTier = PlanId | 'trial';
export type LicenseStatus = 'active' | 'expired' | 'revoked' | 'pending';
export interface ToolProduct { id: string; name: string; category: string; description: string; }
export interface Plan {
  id: PlanId; name: string; description: string;
  priceCents: number | null; currency: 'BRL'; billing: 'once' | 'month';
  installations: number | null; durationLabel: string; features: string[];
}
export interface Catalog { productId: string; name: string; description: string; tools: ToolProduct[]; plans: Plan[]; }
export interface Customer { id: string; name: string; email: string; }
export interface Session { customer: Customer; csrfToken: string; }
export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest extends LoginRequest { name: string; }
export interface CheckoutRequest { productId: string; planId: PlanId; projectName?: string; }
export interface CheckoutResponse { orderId: string; checkoutUrl: string; }
export interface Order { id: string; planId: PlanId; status: 'pending' | 'approved' | 'cancelled' | 'failed'; }
export interface License {
  id: string; productId: string; productName: string; tier: LicenseTier; tierName: string;
  key: string; usedInstallations: number; allowedInstallations: number;
  startsAt: string; expiresAt: string | null; status: LicenseStatus;
}
export interface DownloadRecord { id: string; licenseId: string; filename: string; requestedAt: string; }
export interface SignedDownload { url: string; expiresAt: string; filename: string; }
export interface EvaluationTerms { version: string; title: string; clauses: string[]; }
export interface TrialRequest { productId: string; projectName: string; acceptedTerms: true; termsVersion: string; }
export interface TrialResponse { license: License; }
