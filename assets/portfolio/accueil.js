// Une seule adresse de contact, également accessible par les anciens liens /#contact.
const contact = document.getElementById('coordonnees');
function ouvrirContact() {
  if (location.hash === '#contact') contact.showPopover?.();
}
window.addEventListener('hashchange', ouvrirContact);
contact.addEventListener('toggle', (event) => {
  if (event.newState === 'closed' && location.hash === '#contact') {
    history.replaceState(null, '', location.pathname + location.search);
  }
});
ouvrirContact();

// Si le navigateur ne sait pas rendre une scène en local, garder les liens sur l’image.
if (location.protocol === 'file:' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
  clearTimeout(atelierTimeout);
  document.documentElement.classList.remove('atelier-loading');
}
