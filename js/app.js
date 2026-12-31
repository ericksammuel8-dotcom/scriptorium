// Scriptorium — Bootstrap, Roteador Hash, Temas e Registro PWA
import { openDB, dbGet, dbGetAll, dbPut, getMeta, setMeta } from './core/db.js';
import { isDue } from './core/sm2.js';
import { renderDashboard } from './modules/dashboard.js';
import { renderPlanner } from './modules/planner.js';
import { renderBibleLibrary, renderBookStudy } from './modules/library-bible.js';
import { renderNotebook } from './modules/notebook.js';
import { renderFlashcards } from './modules/flashcards.js';
import { renderActiveLearning } from './modules/active-learning.js';
import { renderTheologyLibrary } from './modules/theology-library.js';
import { renderCentury21 } from './modules/century-21.js';
import { renderEncyclopedia } from './modules/encyclopedia.js';
import { renderKnowledgeGraph } from './modules/knowledge-graph.js';
import { renderSettingsBackup } from './modules/settings-backup.js';
import { renderTimeline } from './modules/timeline.js';
import { renderLexicon } from './modules/lexicon.js';
import { renderAtlas } from './modules/atlas.js';
import { renderReports } from './modules/reports.js';
import { renderBibleReader } from './modules/bible-reader.js';

const ROUTE_TITLES = {
  dashboard: 'Painel Pessoal',
  planner: 'Planejamento Anual 2027',
  bible: 'Biblioteca dos 66 Livros',
  book: 'Estudo Aprofundado do Livro',
  reader: 'Bíblia Offline (BLIVRE)',
  lexicon: 'Dicionário & Léxico Bíblico',
  atlas: 'Atlas Bíblico Interativo',
  notebook: 'Caderno Exegético',
  flashcards: 'Revisão Espaçada & Flashcards',
  active: 'Dúvidas, Discursivas, Memória & Diário',
  reports: 'Relatórios Analíticos de Aprendizado',
  theology: 'Biblioteca Teológica & Comentários Bíblicos',
  timeline: 'Linha do Tempo Histórica e Intelectual',
  century21: 'Teologia e Movimentos do Século XXI',
  encyclopedia: 'Enciclopédia Espiritual & Orações',
  graph: 'Grafo de Conhecimento',
  settings: 'Backup, Importação & IA'
};

async function loadStaticCatalogs() {
  const [booksRes, modRes, themeRes, libRes, primaryRes, prayersRes, comRes, acadRes, c21Res, tlRes, lexRes, atlasRes] = await Promise.all([
    fetch('./data/bible/books-66.json').then((r) => r.json()),
    fetch('./data/theology/modules-12.json').then((r) => r.json()),
    fetch('./data/encyclopedia/spiritual-themes.json').then((r) => r.json()),
    fetch('./data/sources/digital-libraries.json').then((r) => r.json()),
    fetch('./data/theology/primary-sources.json').then((r) => r.json()),
    fetch('./data/prayers/historical-prayers.json').then((r) => r.json()),
    fetch('./data/bible/commentaries.json').then((r) => r.json()),
    fetch('./data/bible/academic-commentaries-guide.json').then((r) => r.json()),
    fetch('./data/theology/century-21.json').then((r) => r.json()),
    fetch('./data/history/timeline.json').then((r) => r.json()),
    fetch('./data/bible/lexicon.json').then((r) => r.json()),
    fetch('./data/bible/atlas.json').then((r) => r.json())
  ]);
  return {
    books: booksRes.books,
    studySectionsSchema: booksRes.studySectionsSchema,
    theologyModules: modRes.modules,
    spiritualThemes: themeRes.themes,
    digitalLibraries: libRes.libraries,
    primarySources: primaryRes.works || [],
    historicalPrayers: prayersRes.prayers || [],
    biblicalCommentaries: comRes.commentaries || [],
    academicCommentariesGuide: acadRes.entries || [],
    century21Movements: c21Res.movements || [],
    timeline: tlRes,
    lexicon: lexRes,
    atlas: atlasRes
  };
}

async function seedVerifiedPrimarySources(catalogs) {
  const alreadySeeded = await getMeta('primarySourcesSeededV2', false);
  if (alreadySeeded) return;

  for (const work of catalogs.primarySources) {
    const existing = await dbGet('theologicalWorks', work.id);
    if (!existing) {
      await dbPut('theologicalWorks', work);
    }
  }

  for (const prayer of catalogs.historicalPrayers) {
    const existing = await dbGet('prayers', prayer.id);
    if (!existing) {
      await dbPut('prayers', prayer);
    }
  }

  // Conecta obras primárias aos temas da Enciclopédia Espiritual no Grafo de Conhecimento
  const themeNameToId = new Map(
    catalogs.spiritualThemes.map((t) => [t.name.toLowerCase(), `theme:${t.id}`])
  );
  for (const work of catalogs.primarySources) {
    for (const themeLabel of work.themes || []) {
      const targetId = themeNameToId.get(themeLabel.toLowerCase());
      if (targetId) {
        const edgeId = `edge_${work.id}_${targetId.replace(':', '_')}`;
        const existingEdge = await dbGet('graphEdges', edgeId);
        if (!existingEdge) {
          await dbPut('graphEdges', {
            id: edgeId,
            sourceId: `work:${work.id}`,
            targetId,
            relation: 'aborda'
          });
        }
      }
    }
  }

  await setMeta('primarySourcesSeededV2', true);
}

async function seedJanuary2027Starter() {
  const already = await getMeta('jan2027StarterSeeded', false);
  if (already) return;

  const existingPlans = await dbGetAll('plans');
  if (existingPlans.length === 0) {
    await dbPut('plans', {
      id: 'plan_jan_2027_romans',
      title: 'Janeiro 2027 — Epístola aos Romanos (Capítulos 1 a 8)',
      targetType: 'book',
      bookId: 'rom',
      startDate: '2027-01-01',
      endDate: '2027-01-31',
      paceNote: '2 capítulos/semana · Bíblia Offline + Calvino lado a lado + Léxico + SM-2',
      notes: 'Semana 1 (Rm 1–2): O Evangelho como poder de Deus (1.16–17) e a universalidade do pecado.\nSemana 2 (Rm 3–4): Justiça de Deus sem a Lei (3.21–26), propiciação (hilastērion) e a fé de Abraão.\nSemana 3 (Rm 5–6): Paz com Deus, Adão vs. Cristo e união com Cristo na santificação.\nSemana 4 (Rm 7–8): Nenhuma condenação em Cristo, vida no Espírito e segurança eterna (8.1–39).',
      status: 'ativo',
      sessions: []
    });
  }

  const existingRom = await dbGet('bookStudies', 'rom');
  if (!existingRom) {
    await dbPut('bookStudies', {
      id: 'rom',
      status: 'em_estudo',
      sections: {},
      pericopes: [],
      lexicon: [],
      crossRefs: []
    });
  }

  await setMeta('jan2027StarterSeeded', true);
}

function applyTheme(theme) {
  const valid = ['light', 'reading', 'dark'].includes(theme) ? theme : 'light';
  document.documentElement.setAttribute('data-theme', valid);
  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.setTheme === valid);
  });
}

function updateDueBadge(count) {
  const el = document.getElementById('nav-due-count');
  if (el) el.textContent = String(count);
}

async function refreshDueBadge() {
  const cards = await dbGetAll('flashcards');
  updateDueBadge(cards.filter((c) => isDue(c)).length);
}

async function init() {
  await openDB();
  const catalogs = await loadStaticCatalogs();
  await seedVerifiedPrimarySources(catalogs);
  await seedJanuary2027Starter();
  const savedTheme = await getMeta('theme', 'light');
  applyTheme(savedTheme);

  const ctx = {
    ...catalogs,
    updateDueBadge
  };

  // Seletor de tema
  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const t = btn.dataset.setTheme;
      applyTheme(t);
      await setMeta('theme', t);
    });
  });

  // Drawer mobile
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const closeDrawer = () => {
    sidebar.classList.remove('open');
    backdrop.classList.remove('open');
  };
  document.getElementById('menu-toggle').addEventListener('click', () => {
    sidebar.classList.toggle('open');
    backdrop.classList.toggle('open');
  });
  backdrop.addEventListener('click', closeDrawer);
  sidebar.querySelectorAll('.nav-link').forEach((link) => link.addEventListener('click', closeDrawer));

  // Status online/offline
  const statusEl = document.getElementById('offline-status');
  const syncOnline = () => {
    statusEl.textContent = navigator.onLine ? 'Local-First · Online' : 'Modo Offline Ativo';
  };
  window.addEventListener('online', syncOnline);
  window.addEventListener('offline', syncOnline);
  syncOnline();

  // Roteador
  const viewEl = document.getElementById('app-view');
  const breadcrumbEl = document.getElementById('topbar-breadcrumb');

  async function route() {
    const hash = window.location.hash.replace(/^#\/?/, '') || 'dashboard';
    const [section, param, param2] = hash.split('/');

    document.querySelectorAll('.nav-link').forEach((a) => {
      const activeKey = section === 'book' ? 'bible' : section;
      a.classList.toggle('active', a.dataset.route === activeKey);
    });

    breadcrumbEl.textContent = `Scriptorium / ${ROUTE_TITLES[section] || 'Painel Pessoal'}`;
    await refreshDueBadge();

    try {
      switch (section) {
        case 'dashboard':
          await renderDashboard(viewEl, ctx);
          break;
        case 'planner':
          await renderPlanner(viewEl, ctx);
          break;
        case 'bible':
          await renderBibleLibrary(viewEl, ctx);
          break;
        case 'book':
          await renderBookStudy(viewEl, ctx, param);
          break;
        case 'reader':
          await renderBibleReader(viewEl, ctx, param, param2);
          break;
        case 'lexicon':
          await renderLexicon(viewEl, ctx);
          break;
        case 'atlas':
          await renderAtlas(viewEl, ctx);
          break;
        case 'notebook':
          await renderNotebook(viewEl, ctx);
          break;
        case 'flashcards':
          await renderFlashcards(viewEl, ctx);
          break;
        case 'active':
          await renderActiveLearning(viewEl, ctx);
          break;
        case 'reports':
          await renderReports(viewEl, ctx);
          break;
        case 'theology':
          await renderTheologyLibrary(viewEl, ctx);
          break;
        case 'timeline':
          await renderTimeline(viewEl, ctx);
          break;
        case 'century21':
          await renderCentury21(viewEl, ctx);
          break;
        case 'encyclopedia':
          await renderEncyclopedia(viewEl, ctx);
          break;
        case 'graph':
          await renderKnowledgeGraph(viewEl, ctx);
          break;
        case 'settings':
          await renderSettingsBackup(viewEl, ctx);
          break;
        default:
          window.location.hash = '#/dashboard';
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (err) {
      console.error(err);
      viewEl.innerHTML = `<div class="empty-state"><h3>Erro ao carregar módulo</h3><p>${err.message}</p></div>`;
    }
  }

  window.addEventListener('hashchange', route);
  await route();

  // Registro do Service Worker PWA
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
