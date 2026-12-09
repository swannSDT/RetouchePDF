// RetouchePDF: two-step flow like the classic online PDF suites.
//   1. The tool's main button says what it does ("Transformer en PDF"...).
//   2. When the file is ready, a "ready" screen shows it with a big
//      "Télécharger" button instead of downloading straight away.
// The real download starts from a tap on that button, which also keeps
// iPhone/iPad browsers happy (they expect downloads to follow a user tap).
//
// French-only site: texts are not routed through i18n (see EXEMPT_FILES in
// scripts/raw-ui-text-scan.mjs). Enabled by VITE_DOWNLOAD_STEP=true.

interface ToolLabels {
  button?: string;
  buttonId?: string;
  done: string;
}

const TOOL_LABELS: Record<string, ToolLabels> = {
  'merge-pdf': {
    button: 'Fusionner les PDF',
    done: 'Vos PDF ont été fusionnés',
  },
  'split-pdf': { button: 'Diviser le PDF', done: 'Votre PDF a été divisé' },
  'delete-pages': {
    button: 'Supprimer les pages',
    done: 'Les pages ont été supprimées',
  },
  'extract-pages': {
    button: 'Extraire les pages',
    done: 'Les pages ont été extraites',
  },
  'organize-pdf': {
    button: 'Enregistrer le nouvel ordre',
    buttonId: 'apply-order-btn',
    done: 'Les pages ont été réorganisées',
  },
  'image-to-pdf': {
    button: 'Transformer en PDF',
    done: 'Vos photos sont en PDF',
  },
  'jpg-to-pdf': {
    button: 'Transformer en PDF',
    done: 'Vos images sont en PDF',
  },
  'word-to-pdf': {
    button: 'Transformer en PDF',
    done: 'Votre document Word est en PDF',
  },
  'powerpoint-to-pdf': {
    button: 'Transformer en PDF',
    done: 'Votre présentation est en PDF',
  },
  'excel-to-pdf': {
    button: 'Transformer en PDF',
    done: 'Votre tableur est en PDF',
  },
  'compress-pdf': {
    button: 'Compresser le PDF',
    done: 'Votre PDF est compressé',
  },
  'repair-pdf': { button: 'Réparer le PDF', done: 'Votre PDF a été réparé' },
  'ocr-pdf': {
    button: 'Lancer l’OCR',
    done: 'Le texte de votre PDF est reconnu',
  },
  'pdf-to-jpg': { button: 'Transformer en JPG', done: 'Vos pages sont en JPG' },
  'pdf-to-word': {
    button: 'Transformer en Word',
    done: 'Votre PDF est en Word',
  },
  'pdf-to-excel': {
    button: 'Transformer en Excel',
    done: 'Votre PDF est en Excel',
  },
  'pdf-to-pdfa': {
    button: 'Transformer en PDF/A',
    done: 'Votre PDF est au format PDF/A',
  },
  'rotate-pdf': { button: 'Faire pivoter', done: 'Votre PDF a été pivoté' },
  'page-numbers': {
    button: 'Numéroter les pages',
    done: 'Les pages sont numérotées',
  },
  'add-watermark': {
    button: 'Ajouter le filigrane',
    done: 'Le filigrane a été ajouté',
  },
  'crop-pdf': {
    button: 'Rogner le PDF',
    buttonId: 'crop-button',
    done: 'Votre PDF a été rogné',
  },
  'form-filler': {
    button: 'Valider le formulaire',
    done: 'Votre formulaire est rempli',
  },
  'unlock-pdf': {
    button: 'Déverrouiller le PDF',
    done: 'Votre PDF est déverrouillé',
  },
  'protect-pdf': { button: 'Protéger le PDF', done: 'Votre PDF est protégé' },
  'sign-pdf': { button: 'Signer le PDF', done: 'Votre PDF est signé' },
  'edit-pdf': { done: 'Votre PDF est prêt' },
};

export const downloadStepEnabled = (): boolean =>
  import.meta.env.VITE_DOWNLOAD_STEP === 'true' &&
  typeof document !== 'undefined';

function currentToolId(): string {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  let path = window.location.pathname;
  if (path.startsWith(base)) path = path.slice(base.length);
  return path
    .replace(/^\/+/, '')
    .replace(/\.html$/, '')
    .split('/')[0];
}

function toolLabels(): ToolLabels | undefined {
  return TOOL_LABELS[currentToolId()];
}

// ---- 1. action button labels -------------------------------------------

export function applyToolButtonLabel(): void {
  if (!downloadStepEnabled()) return;
  const labels = toolLabels();
  if (!labels?.button) return;
  const id = labels.buttonId || 'process-btn';
  const apply = () => {
    const btn = document.getElementById(id);
    if (!btn) return;
    // keep icons, replace the text only
    const textNodes = Array.from(btn.childNodes).filter(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()
    );
    const span = Array.from(btn.querySelectorAll<HTMLElement>('span')).find(
      (s) => !s.querySelector('svg, i, img') && s.textContent?.trim()
    );
    if (textNodes.length) {
      if (textNodes[0].textContent?.trim() === labels.button) return;
      textNodes[0].textContent = labels.button!;
      for (const n of textNodes.slice(1)) n.textContent = '';
    } else if (span) {
      if (span.textContent?.trim() === labels.button) return;
      span.textContent = labels.button!;
    } else if (!btn.querySelector('svg, i, img')) {
      if (btn.textContent?.trim() === labels.button) return;
      btn.textContent = labels.button!;
    }
    btn.removeAttribute('data-i18n');
  };
  apply();
  // Some tools create or re-translate their button later.
  const observer = new MutationObserver(() => apply());
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
}

// ---- 2. "ready" screen with the Télécharger button ----------------------

interface ReadyFile {
  blob: Blob;
  name: string;
  url: string;
}

let screen: HTMLElement | null = null;
let files: ReadyFile[] = [];
let onClose: (() => void) | null = null;
let message = '';

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} Mo`;
};

function triggerDownload(file: ReadyFile) {
  const a = document.createElement('a');
  a.href = file.url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function close() {
  if (!screen) return;
  screen.remove();
  screen = null;
  document.documentElement.style.overflow = '';
  const urls = files.map((f) => f.url);
  files = [];
  message = '';
  // let a download that just started finish reading the blob
  window.setTimeout(() => urls.forEach((u) => URL.revokeObjectURL(u)), 60000);
  const cb = onClose;
  onClose = null;
  cb?.();
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function render() {
  if (!screen) return;
  const labels = toolLabels();
  screen.replaceChildren();

  const card = el('div', 'dl-step-card');
  const check = el('div', 'dl-step-check');
  check.innerHTML =
    '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const title = el(
    'h2',
    'dl-step-title',
    labels?.done ||
      (files.length > 1 ? 'Vos fichiers sont prêts' : 'Votre fichier est prêt')
  );
  title.id = 'dl-step-title';
  card.append(check, title);

  if (message) card.append(el('p', 'dl-step-message', message));

  const list = el('ul', 'dl-step-files');
  for (const f of files) {
    const li = el('li');
    li.append(
      el('span', 'dl-step-name', f.name),
      el('span', 'dl-step-size', formatSize(f.blob.size))
    );
    list.append(li);
  }
  card.append(list);

  const dl = el('button', 'dl-step-download');
  dl.type = 'button';
  dl.innerHTML =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>';
  dl.append(
    el(
      'span',
      '',
      files.length > 1
        ? `Télécharger les ${files.length} fichiers`
        : 'Télécharger'
    )
  );
  dl.addEventListener('click', async () => {
    for (let i = 0; i < files.length; i++) {
      triggerDownload(files[i]);
      if (i < files.length - 1) await new Promise((r) => setTimeout(r, 400));
    }
    const label = dl.querySelector('span');
    if (label) label.textContent = 'Télécharger à nouveau';
  });
  card.append(dl);

  const again = el(
    'button',
    'dl-step-secondary',
    'Recommencer avec un autre fichier'
  );
  again.type = 'button';
  again.addEventListener('click', close);
  const home = el(
    'a',
    'dl-step-link',
    'Retour à l’accueil'
  ) as HTMLAnchorElement;
  home.href = import.meta.env.BASE_URL;
  card.append(again, home);

  screen.append(card);
}

/** Replaces the immediate download: shows the "ready" screen instead. */
export function queueDownload(blob: Blob, filename: string): void {
  files.push({ blob, name: filename, url: URL.createObjectURL(blob) });
  if (!screen) {
    screen = el('div', 'dl-step');
    screen.setAttribute('role', 'dialog');
    screen.setAttribute('aria-modal', 'true');
    screen.setAttribute('aria-labelledby', 'dl-step-title');
    document.body.append(screen);
    document.documentElement.style.overflow = 'hidden';
  }
  render();
}

/**
 * Called by showAlert. While the ready screen is open, a success message is
 * shown on that screen (no extra popup) and its "OK" action runs when the
 * person leaves the screen. Returns true when the alert was handled here.
 */
export function absorbSuccessAlert(
  type: string,
  text: string,
  callback?: () => void
): boolean {
  if (!screen || type !== 'success') return false;
  const generic = /^(PDF|Fichier|File)?.{0,40}(succès|successfully|success)/i;
  if (text && !generic.test(text.trim())) message = text;
  if (callback) {
    const prev = onClose;
    onClose = () => {
      prev?.();
      callback();
    };
  }
  render();
  return true;
}
