// Helpers puros compartilhados por componentes e testes.
export function safeInternalPath(value: string | null | undefined, fallback = '/cliente'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\r\n]/.test(value)) return fallback;
  try {
    const base = new URL('https://portal.invalid');
    const url = new URL(value, base);
    return url.origin === base.origin ? url.pathname + url.search + url.hash : fallback;
  } catch { return fallback; }
}
export function trustedHttpsUrl(value: string, hosts: readonly string[]): URL {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.port ||
      !hosts.some(host => url.hostname === host.toLowerCase())) {
    throw new Error('O endereço recebido não pertence a um domínio autorizado.');
  }
  return url;
}
export function validateSignedDownload(result: {url:string;expiresAt:string}, hosts: readonly string[], demo: boolean): string {
  const expiry = Date.parse(result.expiresAt);
  if (!Number.isFinite(expiry) || expiry <= Date.now()) throw new Error('O link de download já expirou. Solicite outro.');
  if (demo && result.url.startsWith('blob:')) return result.url;
  return trustedHttpsUrl(result.url, hosts).href;
}
export function hasDownloadAccess(license: {status:string;startsAt:string;expiresAt:string|null}, now = Date.now()): boolean {
  const starts = Date.parse(license.startsAt);
  const expiry = license.expiresAt === null ? Infinity : Date.parse(license.expiresAt);
  return license.status === 'active' && Number.isFinite(starts) && starts <= now && expiry > now;
}
export function formatError(error: unknown, fallback = 'Não foi possível concluir a operação. Tente novamente.'): string {
  if (error instanceof Error && error.name !== 'HttpErrorResponse') return error.message;
  if (typeof error === 'object' && error !== null && 'status' in error) {
    switch (error.status) { case 0: return 'Não foi possível conectar à API.'; case 401: return 'Sua sessão expirou. Entre novamente.'; case 403: return 'Você não tem permissão para esta operação.'; case 409: return 'Esta operação já foi realizada ou está em conflito.'; case 429: return 'Muitas solicitações. Aguarde e tente novamente.'; }
  }
  return fallback;
}
