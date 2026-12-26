/** Endereço público do site, definido em .env (VITE_SITE_URL). */
export const SITE = String(import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '');
/** Verdadeiro quando o app está rodando no próprio site publicado (e não na homologação). */
export const onPublicSite = () => !!SITE && location.href.startsWith(SITE + '/');
