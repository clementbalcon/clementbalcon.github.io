// La signature et les icônes du portfolio partagent le même dessin.
// Training garde ses propres icônes.
const trace = 'M1 13Q18 9 25 19Q28 9 52 2Q32 13 27 32Q19 18 1 13Z';
export const signature = `<svg viewBox="0 0 54 36" aria-hidden="true"><path fill="currentColor" d="${trace}"/></svg>Clément <i>Balcon</i>`;
export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">
  <rect width="60" height="60" rx="13" fill="#191816"/>
  <path fill="#e56a49" transform="translate(3 13)" d="${trace}"/>
</svg>
`;
export function icones(base = '') {
  return `<link rel="icon" href="${base}favicon-32.png?v=atelier1" type="image/png" sizes="32x32">
  <link rel="icon" href="${base}favicon.svg?v=atelier1" type="image/svg+xml" sizes="any">
  <link rel="apple-touch-icon" href="${base}apple-touch-icon-portfolio.png?v=atelier1" sizes="180x180">`;
}
