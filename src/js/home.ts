// Simple homepage: a short, curated list of tools grouped like the classic
// online PDF suites, plus a search over every tool of the toolkit.
import '@phosphor-icons/web/regular';
import '../css/styles.css';
import { categories } from './config/tools.js';

interface HomeTool {
  id: string;
  name: string;
  desc: string;
  icon: string;
  keywords?: string;
}

interface HomeCategory {
  title: string;
  color: string;
  tools: HomeTool[];
}

const HOME: HomeCategory[] = [
  {
    title: 'Modifier',
    color: '#a855f7',
    tools: [
      {
        id: 'edit-pdf-text',
        name: 'Modifier le texte',
        desc: 'Corriger des mots à leur place, police conservée',
        icon: 'ph-cursor-text',
        keywords: 'éditer changer corriger texte mot police',
      },
      {
        id: 'edit-pdf',
        name: 'Annoter',
        desc: 'Surligner, commenter, dessiner, ajouter une image',
        icon: 'ph-pencil-simple',
        keywords: 'surligner commentaire dessin forme',
      },
      {
        id: 'rotate-pdf',
        name: 'Faire pivoter',
        desc: 'Tourner une ou toutes les pages',
        icon: 'ph-arrow-clockwise',
        keywords: 'rotation tourner',
      },
      {
        id: 'page-numbers',
        name: 'Numéroter les pages',
        desc: 'Ajouter des numéros de page',
        icon: 'ph-list-numbers',
        keywords: 'numéros pagination',
      },
      {
        id: 'add-watermark',
        name: 'Ajouter un filigrane',
        desc: 'Texte ou image en transparence',
        icon: 'ph-drop',
        keywords: 'filigrane watermark tampon',
      },
      {
        id: 'crop-pdf',
        name: 'Rogner',
        desc: 'Couper les marges des pages',
        icon: 'ph-crop',
        keywords: 'recadrer marges couper',
      },
      {
        id: 'form-filler',
        name: 'Remplir un formulaire',
        desc: 'Compléter les champs d’un PDF',
        icon: 'ph-textbox',
        keywords: 'formulaire champs remplir',
      },
    ],
  },
  {
    title: 'Organiser',
    color: '#ef6c4a',
    tools: [
      {
        id: 'merge-pdf',
        name: 'Fusionner',
        desc: 'Assembler plusieurs PDF en un seul',
        icon: 'ph-unite',
        keywords: 'combiner assembler joindre regrouper',
      },
      {
        id: 'split-pdf',
        name: 'Diviser',
        desc: 'Séparer un PDF en plusieurs fichiers',
        icon: 'ph-scissors',
        keywords: 'séparer découper scinder',
      },
      {
        id: 'delete-pages',
        name: 'Supprimer des pages',
        desc: 'Retirer les pages inutiles',
        icon: 'ph-trash',
        keywords: 'enlever retirer effacer pages',
      },
      {
        id: 'extract-pages',
        name: 'Extraire des pages',
        desc: 'Garder seulement certaines pages',
        icon: 'ph-export',
        keywords: 'extraire garder sélectionner',
      },
      {
        id: 'organize-pdf',
        name: 'Organiser les pages',
        desc: 'Réordonner ou dupliquer des pages',
        icon: 'ph-squares-four',
        keywords: 'ordre réorganiser trier déplacer',
      },
      {
        id: 'image-to-pdf',
        name: 'Photos en PDF',
        desc: 'Transformer des photos ou scans en PDF',
        icon: 'ph-camera',
        keywords: 'scanner scan photo appareil numériser',
      },
    ],
  },
  {
    title: 'Optimiser',
    color: '#22c55e',
    tools: [
      {
        id: 'compress-pdf',
        name: 'Compresser',
        desc: 'Réduire la taille du fichier',
        icon: 'ph-arrows-in',
        keywords: 'réduire alléger taille poids',
      },
      {
        id: 'repair-pdf',
        name: 'Réparer',
        desc: 'Récupérer un PDF endommagé',
        icon: 'ph-wrench',
        keywords: 'corrompu cassé abîmé',
      },
      {
        id: 'ocr-pdf',
        name: 'OCR',
        desc: 'Rendre le texte d’un scan sélectionnable',
        icon: 'ph-text-aa',
        keywords: 'reconnaissance texte scan',
      },
    ],
  },
  {
    title: 'Convertir en PDF',
    color: '#eab308',
    tools: [
      {
        id: 'jpg-to-pdf',
        name: 'JPG en PDF',
        desc: 'Images JPG vers PDF',
        icon: 'ph-file-jpg',
        keywords: 'image photo jpeg',
      },
      {
        id: 'word-to-pdf',
        name: 'Word en PDF',
        desc: 'Documents .doc et .docx',
        icon: 'ph-file-doc',
        keywords: 'docx doc document',
      },
      {
        id: 'powerpoint-to-pdf',
        name: 'PowerPoint en PDF',
        desc: 'Présentations .ppt et .pptx',
        icon: 'ph-presentation',
        keywords: 'pptx ppt diapo présentation',
      },
      {
        id: 'excel-to-pdf',
        name: 'Excel en PDF',
        desc: 'Tableurs .xls et .xlsx',
        icon: 'ph-file-xls',
        keywords: 'xlsx xls tableur tableau',
      },
    ],
  },
  {
    title: 'Convertir depuis un PDF',
    color: '#3b82f6',
    tools: [
      {
        id: 'pdf-to-jpg',
        name: 'PDF en JPG',
        desc: 'Chaque page en image',
        icon: 'ph-image',
        keywords: 'image photo jpeg',
      },
      {
        id: 'pdf-to-word',
        name: 'PDF en Word',
        desc: 'Document modifiable .docx',
        icon: 'ph-file-doc',
        keywords: 'docx doc document',
      },
      {
        id: 'pdf-to-excel',
        name: 'PDF en Excel',
        desc: 'Tableaux vers .xlsx',
        icon: 'ph-table',
        keywords: 'xlsx tableur tableau',
      },
      {
        id: 'pdf-to-pdfa',
        name: 'PDF en PDF/A',
        desc: 'Format d’archivage',
        icon: 'ph-archive',
        keywords: 'archive archivage pdfa',
      },
    ],
  },
  {
    title: 'Sécurité',
    color: '#0ea5e9',
    tools: [
      {
        id: 'sign-pdf',
        name: 'Signer',
        desc: 'Dessiner ou taper votre signature',
        icon: 'ph-signature',
        keywords: 'signature parapher',
      },
      {
        id: 'protect-pdf',
        name: 'Protéger',
        desc: 'Ajouter un mot de passe',
        icon: 'ph-lock',
        keywords: 'mot de passe chiffrer sécuriser',
      },
      {
        id: 'unlock-pdf',
        name: 'Déverrouiller',
        desc: 'Retirer le mot de passe',
        icon: 'ph-lock-open',
        keywords: 'mot de passe enlever débloquer',
      },
      {
        id: 'edit-pdf',
        name: 'Masquer des informations',
        desc: 'Caviarder du texte sensible',
        icon: 'ph-eye-slash',
        keywords: 'caviarder censurer masquer noircir',
      },
      {
        id: 'compare-pdfs',
        name: 'Comparer',
        desc: 'Voir les différences entre deux PDF',
        icon: 'ph-columns',
        keywords: 'différence comparer versions',
      },
    ],
  },
];

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');
const href = (id: string) => `${BASE}${id}.html`;

const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function toolRow(tool: HomeTool, color: string): HTMLAnchorElement {
  const a = document.createElement('a');
  a.className = 'home-tool';
  a.href = href(tool.id);
  const icon = document.createElement('span');
  icon.className = 'home-tool-icon';
  icon.style.backgroundColor = color;
  const i = document.createElement('i');
  i.className = `ph ${tool.icon}`;
  i.setAttribute('aria-hidden', 'true');
  icon.appendChild(i);
  const text = document.createElement('span');
  text.className = 'home-tool-text';
  const name = document.createElement('span');
  name.className = 'home-tool-name';
  name.textContent = tool.name;
  const desc = document.createElement('span');
  desc.className = 'home-tool-desc';
  desc.textContent = tool.desc;
  text.append(name, desc);
  a.append(icon, text);
  return a;
}

function renderCategories(root: HTMLElement) {
  for (const cat of HOME) {
    const section = document.createElement('section');
    section.className = 'home-cat';
    const h = document.createElement('h2');
    h.className = 'home-cat-title';
    h.textContent = cat.title;
    const list = document.createElement('div');
    list.className = 'home-cat-list';
    for (const t of cat.tools) list.appendChild(toolRow(t, cat.color));
    section.append(h, list);
    root.appendChild(section);
  }
}

// ---- search over every tool (curated names first, then the full toolkit)

interface SearchItem {
  tool: HomeTool;
  color: string;
  hay: string;
}

let frTools: Record<string, { name?: string; subtitle?: string }> = {};

async function loadFrenchNames() {
  try {
    const res = await fetch(`${BASE}locales/fr/tools.json`);
    if (res.ok) frTools = await res.json();
  } catch {}
}

const camel = (id: string) =>
  id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const ODD_KEYS: Record<string, string> = {
  'organize-pdf': 'duplicateOrganize',
  'image-to-pdf': 'imageToPdf',
  'compare-pdfs': 'comparePdfs',
  'form-filler': 'pdfFormFiller',
  'form-creator': 'createPdfForm',
  'edit-pdf': 'pdfEditor',
  bookmark: 'editBookmarks',
  'protect-pdf': 'protectPdf',
};

function buildIndex(): SearchItem[] {
  const items: SearchItem[] = [];
  const seen = new Set<string>();
  for (const cat of HOME) {
    for (const t of cat.tools) {
      const key = t.id + '|' + t.name;
      if (seen.has(key)) continue;
      seen.add(key);
      seen.add(t.id);
      items.push({
        tool: t,
        color: cat.color,
        hay: norm(`${t.name} ${t.desc} ${t.keywords || ''}`),
      });
    }
  }
  for (const cat of categories) {
    for (const tool of cat.tools) {
      if (seen.has(tool.id)) continue;
      seen.add(tool.id);
      const fr = frTools[ODD_KEYS[tool.id] || camel(tool.id)] || {};
      const name = fr.name || tool.name;
      const desc = fr.subtitle || tool.subtitle || '';
      items.push({
        tool: {
          id: tool.id,
          name,
          desc,
          icon: tool.icon || 'ph-file-pdf',
        },
        color: '#6b7280',
        hay: norm(`${name} ${desc} ${tool.name} ${tool.subtitle || ''}`),
      });
    }
  }
  return items;
}

function setupSearch(index: () => SearchItem[]) {
  const input = document.getElementById('home-search') as HTMLInputElement;
  const results = document.getElementById('home-results') as HTMLElement;
  const cats = document.getElementById('home-categories') as HTMLElement;
  const featured = document.getElementById('home-featured') as HTMLElement;
  const run = () => {
    const q = norm(input.value.trim());
    if (!q) {
      results.hidden = true;
      cats.hidden = false;
      featured.hidden = false;
      return;
    }
    const words = q.split(/\s+/);
    const hits = index().filter((it) => words.every((w) => it.hay.includes(w)));
    results.replaceChildren();
    if (!hits.length) {
      const p = document.createElement('p');
      p.className = 'home-empty';
      p.textContent = 'Aucun outil trouvé.';
      results.appendChild(p);
    } else {
      const list = document.createElement('div');
      list.className = 'home-cat-list';
      for (const h of hits.slice(0, 40))
        list.appendChild(toolRow(h.tool, h.color));
      results.appendChild(list);
    }
    results.hidden = false;
    cats.hidden = true;
    featured.hidden = true;
  };
  input.addEventListener('input', run);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      input.value = '';
      run();
    } else if (e.key === 'Enter') {
      const first = results.querySelector<HTMLAnchorElement>('a');
      if (first) window.location.href = first.href;
    }
  });
}

function setupAllTools(index: () => SearchItem[]) {
  const btn = document.getElementById('home-all-btn') as HTMLButtonElement;
  const box = document.getElementById('home-all') as HTMLElement;
  btn.addEventListener('click', () => {
    if (!box.hidden) {
      box.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      return;
    }
    if (!box.childElementCount) {
      const list = document.createElement('div');
      list.className = 'home-cat-list';
      const curated = new Set(HOME.flatMap((c) => c.tools.map((t) => t.id)));
      for (const it of index().filter((i) => !curated.has(i.tool.id)))
        list.appendChild(toolRow(it.tool, it.color));
      box.appendChild(list);
    }
    box.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  });
}

let cached: SearchItem[] | null = null;
const getIndex = () => (cached ??= buildIndex());

renderCategories(document.getElementById('home-categories') as HTMLElement);
setupSearch(getIndex);
setupAllTools(getIndex);
void loadFrenchNames().then(() => {
  cached = null;
});
