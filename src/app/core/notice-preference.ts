// Guarda somente a versão do aviso lida, sem identificador pessoal.
export const NOTICE_KEY = 'softdown-privacy-notice-v1';
export interface NoticeStorage { getItem(key:string):string|null; setItem(key:string,value:string):void; }
export function noticeDismissed(storage:NoticeStorage|null):boolean {
  try { return storage?.getItem(NOTICE_KEY)==='read'; } catch { return false; }
}
export function rememberNotice(storage:NoticeStorage|null):void {
  try { storage?.setItem(NOTICE_KEY,'read'); } catch { /* Aviso pode ser fechado mesmo sem armazenamento local. */ }
}
