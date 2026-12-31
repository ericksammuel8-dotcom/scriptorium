// Módulo 7 — Linha do Tempo Histórica e Intelectual
import { escapeHtml } from '../core/utils.js';

export async function renderTimeline(container, ctx) {
  const eras = ctx.timeline?.eras || [];
  const events = ctx.timeline?.events || [];

  let activeEra = 'all';
  let activeCategory = 'all';
  let query = '';

  const categories = [...new Set(events.map((e) => e.category))];

  function render() {
    const filtered = events.filter((e) => {
      if (activeEra !== 'all' && e.era !== activeEra) return false;
      if (activeCategory !== 'all' && e.category !== activeCategory) return false;
      if (query) {
        const hay = `${e.year} ${e.title} ${e.summary} ${(e.references || []).join(' ')}`.toLowerCase();
        if (!hay.includes(query.toLowerCase())) return false;
      }
      return true;
    });

    container.innerHTML = `
      <header class="page-header">
        <div>
          <span class="eyebrow">Módulo 7 · História da Redenção e da Interpretação</span>
          <h1 class="page-title">Linha do Tempo Histórica e Intelectual</h1>
          <p class="page-subtitle">Cronologia sincronizada entre História Bíblica, Concílios Ecumênicos, Patrística, Reforma Protestante, Confissões e Século XXI.</p>
        </div>
      </header>

      <div class="card">
        <div class="grid-3">
          <div class="field">
            <label for="tl-search">Buscar evento, concílio ou teólogo</label>
            <input id="tl-search" type="search" placeholder="Ex.: Niceia, Calcedônia, Calvino, Êxodo..." value="${escapeHtml(query)}" />
          </div>
          <div class="field">
            <label for="tl-era">Período Histórico</label>
            <select id="tl-era">
              <option value="all">Todos os períodos (${events.length})</option>
              ${eras.map((er) => `<option value="${er.id}" ${activeEra === er.id ? 'selected' : ''}>${escapeHtml(er.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="tl-cat">Categoria</label>
            <select id="tl-cat">
              <option value="all">Todas as categorias</option>
              ${categories.map((c) => `<option value="${escapeHtml(c)}" ${activeCategory === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>

      <div class="stack" style="margin-top: 1.25rem;">
        ${filtered.length === 0 ? `<div class="empty-state"><h3>Nenhum marco encontrado</h3><p>Tente ajustar os filtros de período ou categoria.</p></div>` : ''}
        ${filtered.map((ev) => {
          const eraObj = eras.find((x) => x.id === ev.era);
          const actionHref = ev.bookId ? `#/book/${ev.bookId}` : (ev.route || null);
          const actionLabel = ev.bookId ? 'Abrir livro relacionado' : 'Explorar no acervo';
          return `
            <article class="card" style="border-left: 3px solid var(--accent-primary);">
              <div class="card-header">
                <div>
                  <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.35rem;">
                    <span class="badge accent">${escapeHtml(ev.year)}</span>
                    <span class="badge">${escapeHtml(ev.category)}</span>
                    ${eraObj ? `<span class="badge">${escapeHtml(eraObj.name)}</span>` : ''}
                  </div>
                  <h2 class="card-title">${escapeHtml(ev.title)}</h2>
                </div>
                ${actionHref ? `<a href="${actionHref}" class="btn btn-sm">${actionLabel}</a>` : ''}
              </div>
              <p class="reading-text" style="margin: 0.5rem 0 0.75rem;">${escapeHtml(ev.summary)}</p>
              ${(ev.references || []).length ? `
                <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                  ${ev.references.map((r) => `<span class="badge" style="font-family:var(--font-ui);">${escapeHtml(r)}</span>`).join('')}
                </div>
              ` : ''}
            </article>
          `;
        }).join('')}
      </div>
    `;

    container.querySelector('#tl-search').addEventListener('input', (e) => {
      query = e.target.value;
      render();
      const inp = container.querySelector('#tl-search');
      if (inp) { inp.focus(); inp.setSelectionRange(query.length, query.length); }
    });
    container.querySelector('#tl-era').addEventListener('change', (e) => { activeEra = e.target.value; render(); });
    container.querySelector('#tl-cat').addEventListener('change', (e) => { activeCategory = e.target.value; render(); });
  }

  render();
}
