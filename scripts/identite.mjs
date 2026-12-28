// La signature et les icônes du portfolio partagent le même monogramme.
// Training garde ses propres icônes.
export const rouge = '#ef333b';
const lettres = `<path d="M46 0 0 24V81L46 100V70L33 65.5V78L13 69.75V33L33 22.5V36L46 30Z"/><path fill-rule="evenodd" d="M50 0 90 20.875 96 29V45L91 50.5 96 56V76L91 83.06 50 100ZM63 22.5V40L81 44.5 83 42V33L81 31ZM63 55.5V78L81 71.9 83 69.5V61.5L81 59Z"/>`;
export const signature = `<svg viewBox="0 0 96 100" fill="${rouge}" aria-hidden="true">${lettres}</svg>Clément <i>Balcon</i>`;
export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 0 100 100" fill="${rouge}" role="img" aria-label="Clément Balcon">
  ${lettres}
</svg>
`;
export function icones(base = '') {
  return `<link rel="icon" href="${base}favicon-32.png?v=cb1" type="image/png" sizes="32x32">
  <link rel="icon" href="${base}favicon.svg?v=cb1" type="image/svg+xml" sizes="any">
  <link rel="apple-touch-icon" href="${base}apple-touch-icon-portfolio.png?v=cb1" sizes="180x180">`;
}
