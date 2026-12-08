// First-use hint shown on phones when the text editor opens.
// French-only site: the text is not routed through i18n (see EXEMPT_FILES
// in scripts/raw-ui-text-scan.mjs).
export function showMobileHint() {
  const KEY = 'pdf-edit-mobile-hint';
  let seen = 0;
  try {
    seen = parseInt(localStorage.getItem(KEY) || '0') || 0;
    localStorage.setItem(KEY, String(seen + 1));
  } catch {}
  if (seen >= 3) return;
  const app = document.getElementById('text-editor-app');
  if (!app) return;
  const hint = document.createElement('div');
  hint.className = 'mobile-edit-hint';
  hint.setAttribute('role', 'status');
  hint.textContent =
    'Écartez deux doigts pour zoomer, puis touchez un texte pour le modifier. Le bouton en haut à droite télécharge le PDF.';
  app.appendChild(hint);
  const close = () => hint.remove();
  window.setTimeout(close, 7000);
  window.addEventListener('touchstart', close, { once: true, passive: true });
}
