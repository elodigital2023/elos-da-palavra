// Versículos em destaque na home (um por dia). O texto vem sempre da base, nunca daqui.
export const FEATURED = [
  'JOH.3.16', 'PSA.23.1', 'ISA.40.31', 'ROM.8.28', 'PHI.4.13', 'PRO.3.5', 'JOS.1.9',
  'MAT.11.28', 'PSA.46.1', 'JER.29.11', 'HEB.11.1', 'LAM.3.22', 'JOH.14.6', 'ROM.5.8',
];
export function featuredOfDay(now: number): string {
  const d = new Date(now);
  const n = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000);
  return FEATURED[n % FEATURED.length];
}
