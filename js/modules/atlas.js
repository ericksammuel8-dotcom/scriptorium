// Módulo 6 — Atlas Bíblico Interativo (Offline SVG)
import { escapeHtml } from '../core/utils.js';

export async function renderAtlas(container, ctx) {
  const maps = ctx.atlas?.maps || [];
  let activeMapId = maps[0]?.id || 'ane';
  let activeSiteId = maps[0]?.sites?.[0]?.id || null;

  function render() {
    const map = maps.find((m) => m.id === activeMapId) || maps[0];
    if (!map) {
      container.innerHTML = `<div class="empty-state"><h3>Atlas indisponível</h3></div>`;
      return;
    }
    const site = map.sites.find((s) => s.id === activeSiteId) || map.sites[0];
    activeSiteId = site?.id || null;

    container.innerHTML = `
      <header class="page-header">
        <div>
          <span class="eyebrow">Módulo 6 · Geografia Histórica da Redenção</span>
          <h1 class="page-title">Atlas Bíblico Interativo (Offline)</h1>
          <p class="page-subtitle">Mapas vetoriais em SVG para consulta offline com locais-chave, rotas históricas e acesso direto aos livros e capítulos correspondentes.</p>
        </div>
      </header>

      <div class="tabs" role="tablist">
        ${maps.map((m) => `
          <button type="button" class="tab-btn ${m.id === map.id ? 'active' : ''}" data-map="${m.id}">
            ${escapeHtml(m.title)}
          </button>
        `).join('')}
      </div>

      <div class="grid-2" style="grid-template-columns: minmax(0, 1.65fr) minmax(260px, 1fr); align-items:start;">
        <div class="card">
          <div style="margin-bottom:0.75rem;">
            <h2 class="card-title">${escapeHtml(map.title)}</h2>
            <p class="page-subtitle" style="margin:0.2rem 0 0; font-size:0.9rem;">${escapeHtml(map.subtitle)}</p>
          </div>
          <div style="border:1px solid var(--border-subtle); border-radius:8px; overflow:hidden; background:var(--bg-subtle);">
            <svg viewBox="${map.viewBox}" width="100%" height="auto" role="img" aria-label="${escapeHtml(map.title)}" style="display:block;">
              <rect x="0" y="0" width="800" height="460" fill="var(--bg-elevated)" />
              ${(map.waterRegions || []).map((w) => `
                <path d="${w.path}" fill="var(--accent-soft)" stroke="var(--border-strong)" stroke-width="1" opacity="0.75" />
                <text x="${w.labelX}" y="${w.labelY}" text-anchor="middle" font-family="var(--font-serif)" font-style="italic" font-size="13" fill="var(--text-muted)">${escapeHtml(w.label)}</text>
              `).join('')}
              ${(map.rivers || []).map((r) => `
                <path d="${r.d}" fill="none" stroke="var(--accent-secondary)" stroke-width="2" opacity="0.65" />
              `).join('')}
              ${(map.routes || []).map((rt) => `
                <path d="${rt.d}" fill="none" stroke="var(--accent-primary)" stroke-width="2" ${rt.dashed ? 'stroke-dasharray="6 5"' : ''} opacity="0.7" />
              `).join('')}
              ${map.sites.map((s) => {
                const isSel = s.id === activeSiteId;
                return `
                  <g class="atlas-site" data-site="${s.id}" style="cursor:pointer;">
                    ${isSel ? `<circle cx="${s.x}" cy="${s.y}" r="14" fill="var(--accent-primary)" opacity="0.18" />` : ''}
                    <circle cx="${s.x}" cy="${s.y}" r="${isSel ? 7 : 5}" fill="${isSel ? 'var(--accent-primary)' : 'var(--bg-surface)'}" stroke="var(--accent-primary)" stroke-width="2" />
                    <text x="${s.x}" y="${s.y - 11}" text-anchor="middle" font-family="var(--font-ui)" font-size="11.5" font-weight="${isSel ? '700' : '500'}" fill="var(--text-primary)">${escapeHtml(s.name)}</text>
                  </g>
                `;
              }).join('')}
            </svg>
          </div>
          <p style="font-size:0.82rem; color:var(--text-muted); margin-top:0.6rem;">Clique em qualquer localidade no mapa para inspecionar seu contexto histórico e abrir o texto bíblico relacionado.</p>
        </div>

        <aside class="card">
          ${site ? `
            <span class="eyebrow">Localidade Selecionada</span>
            <h2 class="card-title" style="margin-top:0.25rem;">${escapeHtml(site.name)}</h2>
            <p class="reading-text" style="margin:0.75rem 0;">${escapeHtml(site.desc)}</p>
            <div style="margin-bottom:0.9rem;">
              <strong style="font-size:0.82rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--text-muted);">Passagens-Chave</strong>
              <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-top:0.4rem;">
                ${(site.refs || []).map((r) => `<span class="badge">${escapeHtml(r)}</span>`).join('')}
              </div>
            </div>
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              ${site.bookId ? `<a href="#/book/${site.bookId}" class="btn btn-primary btn-sm">Estudar Livro</a>` : ''}
              ${site.bookId ? `<a href="#/reader/${site.bookId}/1" class="btn btn-sm">Ler na Bíblia Offline</a>` : ''}
            </div>
          ` : ''}

          <hr style="border:none; border-top:1px solid var(--border-subtle); margin:1rem 0;" />
          <strong style="font-size:0.82rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--text-muted);">Locais neste mapa</strong>
          <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:0.5rem;">
            ${map.sites.map((s) => `
              <button type="button" class="btn btn-sm ${s.id === activeSiteId ? 'btn-primary' : ''}" data-site-btn="${s.id}">
                ${escapeHtml(s.name)}
              </button>
            `).join('')}
          </div>
        </aside>
      </div>
    `;

    container.querySelectorAll('[data-map]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeMapId = btn.dataset.map;
        const nextMap = maps.find((m) => m.id === activeMapId);
        activeSiteId = nextMap?.sites?.[0]?.id || null;
        render();
      });
    });

    container.querySelectorAll('[data-site], [data-site-btn]').forEach((el) => {
      el.addEventListener('click', () => {
        activeSiteId = el.dataset.site || el.dataset.siteBtn;
        render();
      });
    });
  }

  render();
}
