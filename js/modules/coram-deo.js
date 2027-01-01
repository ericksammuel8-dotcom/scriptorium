// Coram Deo — Estúdio de Narrativa Cristã, Animação Filosófica e Inteligência Editorial
import { dbGetAll, dbPut, dbDelete } from '../core/db.js';
import { uid, esc, showToast, downloadTextFile } from '../core/utils.js';

const STATUS_LABELS = {
  planned: { label: 'Planejado', badge: 'badge-muted' },
  researched: { label: 'Pesquisado', badge: 'badge-gold' },
  approved: { label: 'Aprovado', badge: 'badge-green' },
  generating: { label: 'Em Produção', badge: 'badge-burgundy' },
  exported: { label: 'Exportado', badge: 'badge-green' },
  published: { label: 'Publicado', badge: 'badge-green' }
};

export async function renderCoramDeo(container, ctx) {
  const hub = ctx.coramDeoHub || { palette: [], cast: [], series: [], episodes: [] };
  let activeTab = 'pilots'; // 'pilots' | 'series' | 'art' | 'new'
  let filterStatus = 'all';

  async function render() {
    const customPautas = await dbGetAll('coramDeoPautas');
    const allEpisodes = [
      ...(hub.episodes || []).map((e) => ({ ...e, isCore: true })),
      ...customPautas.map((e) => ({ ...e, isCore: false }))
    ];
    const filtered = filterStatus === 'all'
      ? allEpisodes
      : allEpisodes.filter((e) => (e.status || 'planned') === filterStatus);

    container.innerHTML = `
      <section class="page-header">
        <div>
          <div class="page-eyebrow">Estúdio Editorial &amp; Audiovisual · Living Manuscript</div>
          <h1>Coram Deo — Sabedoria Antiga para a Alma Moderna</h1>
          <p class="page-lead">
            Cérebro editorial e teológico do canal Coram Deo: conecta diretamente seus estudos bíblicos e fontes primárias
            (Pais do Deserto, Reforma, Puritanos e Literatura) aos pilotos, séries e backlog de episódios.
          </p>
        </div>
        <div class="row">
          <a href="#/encyclopedia" class="btn btn-secondary btn-sm">27 Temas da Alma</a>
          <button type="button" class="btn btn-primary btn-sm" id="cd-export-md">Exportar Backlog (MD)</button>
        </div>
      </section>

      <div class="grid-4" style="display:grid; grid-template-columns:repeat(auto-fit,minmax(190px,1fr)); gap:0.85rem;">
        <div class="kpi-card">
          <span class="kpi-label">Pilotos &amp; Pautas</span>
          <span class="kpi-value">${allEpisodes.length}</span>
          <span class="kpi-sub">EP001 &amp; EP002 prontos · ${customPautas.length} autorais</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Séries Editoriais</span>
          <span class="kpi-value">${(hub.series || []).length}</span>
          <span class="kpi-sub">Fábulas da Alma prioritária</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Elenco &amp; Voz</span>
          <span class="kpi-value">${(hub.cast || []).length}</span>
          <span class="kpi-sub">Peregrino · Sábio · Pais do Deserto</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Direção Artística</span>
          <span class="kpi-value" style="font-size:1.15rem;">Living Manuscript</span>
          <span class="kpi-sub">Imagem primeiro, vídeo depois</span>
        </div>
      </div>

      <div class="tabs-bar" style="margin-top:1.25rem;">
        <button type="button" class="tab-btn ${activeTab === 'pilots' ? 'active' : ''}" data-tab="pilots">Pilotos &amp; Backlog (${allEpisodes.length})</button>
        <button type="button" class="tab-btn ${activeTab === 'series' ? 'active' : ''}" data-tab="series">13 Séries Editoriais</button>
        <button type="button" class="tab-btn ${activeTab === 'art' ? 'active' : ''}" data-tab="art">Living Manuscript &amp; Elenco</button>
        <button type="button" class="tab-btn ${activeTab === 'new' ? 'active' : ''}" data-tab="new">+ Nova Pauta</button>
      </div>

      <div id="cd-body" style="margin-top:1rem;"></div>
    `;

    const body = container.querySelector('#cd-body');

    if (activeTab === 'pilots') {
      body.innerHTML = `
        <div class="row" style="margin-bottom:1rem; gap:0.5rem; flex-wrap:wrap;">
          <button class="btn btn-sm ${filterStatus === 'all' ? 'btn-primary' : 'btn-secondary'}" data-filter="all">Todos (${allEpisodes.length})</button>
          <button class="btn btn-sm ${filterStatus === 'researched' ? 'btn-primary' : 'btn-secondary'}" data-filter="researched">Pesquisados</button>
          <button class="btn btn-sm ${filterStatus === 'planned' ? 'btn-primary' : 'btn-secondary'}" data-filter="planned">Planejados</button>
          <button class="btn btn-sm ${filterStatus === 'approved' ? 'btn-primary' : 'btn-secondary'}" data-filter="approved">Aprovados</button>
        </div>
        <div class="stack">
          ${filtered.map((ep) => {
            const st = STATUS_LABELS[ep.status] || STATUS_LABELS.planned;
            return `
              <article class="card">
                <div class="card-header">
                  <div>
                    <div class="page-eyebrow">${esc(ep.code || 'Pauta')} · ${esc(ep.series || '')}</div>
                    <h3 class="card-title" style="margin-top:0.2rem;">${esc(ep.title)}</h3>
                  </div>
                  <span class="badge ${st.badge}">${st.label}</span>
                </div>
                <div class="callout callout-note" style="margin:0.75rem 0;">
                  <strong>Gancho:</strong> ${esc(ep.hook)}
                </div>
                <div class="grid-2" style="gap:0.75rem; margin-bottom:0.75rem;">
                  <div>
                    <div class="text-xs text-muted">Base Bíblica &amp; Fonte Primária</div>
                    <p style="margin:0.25rem 0 0;">
                      <strong>${esc(ep.bibleRef || '—')}</strong> · ${esc(ep.sourceLabel || '—')}
                    </p>
                  </div>
                  <div>
                    <div class="text-xs text-muted">Formato &amp; Callback</div>
                    <p style="margin:0.25rem 0 0;">${esc(ep.format || 'Short 60–90s')} — <em>${esc(ep.callback || '')}</em></p>
                  </div>
                </div>
                ${ep.theologyGuardrail ? `
                  <div class="callout" style="margin-bottom:0.75rem; border-left:3px solid var(--accent-burgundy);">
                    <strong>Guarda-corpo Teológico (Sola Scriptura):</strong> ${esc(ep.theologyGuardrail)}
                  </div>
                ` : ''}
                <div class="row" style="justify-content:space-between; flex-wrap:wrap; gap:0.5rem;">
                  <div class="row" style="gap:0.35rem; flex-wrap:wrap;">
                    ${(ep.themes || []).map((t) => `<span class="badge badge-muted">#${esc(t)}</span>`).join('')}
                  </div>
                  <div class="row" style="gap:0.4rem;">
                    ${ep.bookId ? `<a class="btn btn-secondary btn-sm" href="#/reader/${esc(ep.bookId)}/${ep.chapter || 1}">Ler ${esc(ep.bibleRef)} na Bíblia</a>` : ''}
                    ${ep.sourceId ? `<a class="btn btn-secondary btn-sm" href="#/theology">Abrir Fonte na Biblioteca</a>` : ''}
                    ${!ep.isCore ? `<button type="button" class="btn btn-ghost btn-sm" data-del-pauta="${esc(ep.id)}">Excluir</button>` : ''}
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `;

      body.querySelectorAll('[data-filter]').forEach((b) => {
        b.addEventListener('click', () => {
          filterStatus = b.dataset.filter;
          render();
        });
      });
      body.querySelectorAll('[data-del-pauta]').forEach((b) => {
        b.addEventListener('click', async () => {
          await dbDelete('coramDeoPautas', b.dataset.delPauta);
          showToast('Pauta removida.');
          render();
        });
      });
    } else if (activeTab === 'series') {
      body.innerHTML = `
        <div class="grid-2">
          ${(hub.series || []).map((s) => `
            <article class="card">
              <div class="card-header">
                <h3 class="card-title">${esc(s.name)}</h3>
                <span class="badge ${s.status.includes('Prioritária') ? 'badge-burgundy' : s.status.includes('Ativa') ? 'badge-green' : 'badge-muted'}">${esc(s.status)}</span>
              </div>
              <p class="text-sm text-muted" style="margin-top:0.5rem;">${esc(s.focus)}</p>
            </article>
          `).join('')}
        </div>
      `;
    } else if (activeTab === 'art') {
      body.innerHTML = `
        <div class="card" style="margin-bottom:1rem;">
          <h3 class="card-title">Paleta Oficial — Living Manuscript (V2)</h3>
          <p class="text-sm text-muted" style="margin-bottom:0.75rem;">
            Um antigo livro de sabedoria cristã ganhando vida: pigmentos, nanquim, aquarela, textura orgânica de papel e composição cinematográfica.
          </p>
          <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(140px,1fr)); gap:0.75rem;">
            ${(hub.palette || []).map((c) => `
              <div style="border:1px solid var(--border); border-radius:var(--radius-sm); overflow:hidden;">
                <div style="height:48px; background:${esc(c.hex)};"></div>
                <div style="padding:0.5rem; font-size:0.8rem;">
                  <strong>${esc(c.name)}</strong><br/>
                  <span class="text-muted">${esc(c.hex)}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <h3 class="card-title">Elenco &amp; Bíblia de Personagens</h3>
          <div class="stack" style="margin-top:0.75rem;">
            ${(hub.cast || []).map((ch) => `
              <div style="padding:0.75rem; border:1px solid var(--border); border-radius:var(--radius-sm);">
                <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
                  <strong>${esc(ch.name)}</strong>
                  <span class="badge badge-gold">${esc(ch.role)}</span>
                </div>
                <p class="text-sm text-muted" style="margin:0.4rem 0 0;">${esc(ch.visual)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeTab === 'new') {
      body.innerHTML = `
        <form id="cd-new-form" class="card stack">
          <h3 class="card-title">Registrar Nova Pauta Coram Deo</h3>
          <div class="grid-2">
            <label class="field">
              <span>Título da Pauta</span>
              <input name="title" required placeholder="Ex.: A Ira que Destrói por Dentro — Evágrio e Efésios 4" />
            </label>
            <label class="field">
              <span>Série Editorial</span>
              <select name="series">
                ${(hub.series || []).map((s) => `<option value="${esc(s.name)}">${esc(s.name)}</option>`).join('')}
              </select>
            </label>
          </div>
          <label class="field">
            <span>Gancho (Texto/Pergunta no 1º Quadro)</span>
            <input name="hook" required placeholder="Ex.: Por que guardar ressentimento parece justiça mas envenena a alma?" />
          </label>
          <div class="grid-2">
            <label class="field">
              <span>Base Bíblica</span>
              <input name="bibleRef" placeholder="Ex.: Ef 4.26–32" />
            </label>
            <label class="field">
              <span>Fonte Primária / Autor Histórico</span>
              <input name="sourceLabel" placeholder="Ex.: João Cassiano, Institutas VIII" />
            </label>
          </div>
          <label class="field">
            <span>Guarda-corpo Teológico &amp; Aplicação</span>
            <textarea name="theologyGuardrail" rows="3" placeholder="Distinguir texto bíblico, fonte histórica e dramatização..."></textarea>
          </label>
          <div class="row">
            <button type="submit" class="btn btn-primary">Salvar Pauta no Backlog</button>
          </div>
        </form>
      `;

      body.querySelector('#cd-new-form').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        await dbPut('coramDeoPautas', {
          id: uid('cd_pauta'),
          code: 'Pauta Autoral',
          title: String(fd.get('title') || '').trim(),
          series: String(fd.get('series') || 'Fábulas da Alma'),
          hook: String(fd.get('hook') || '').trim(),
          bibleRef: String(fd.get('bibleRef') || '').trim(),
          sourceLabel: String(fd.get('sourceLabel') || '').trim(),
          theologyGuardrail: String(fd.get('theologyGuardrail') || '').trim(),
          status: 'planned',
          themes: []
        });
        showToast('Nova pauta salva no backlog Coram Deo!');
        activeTab = 'pilots';
        render();
      });
    }

    container.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render();
      });
    });

    container.querySelector('#cd-export-md').addEventListener('click', () => {
      const md = [
        '# Coram Deo — Backlog Editorial (Exportado do Scriptorium)',
        '',
        ...allEpisodes.map((e) => [
          `## ${e.code || 'Pauta'}: ${e.title}`,
          `- **Série:** ${e.series || ''}`,
          `- **Status:** ${e.status || 'planned'}`,
          `- **Gancho:** ${e.hook || ''}`,
          `- **Base Bíblica:** ${e.bibleRef || ''}`,
          `- **Fonte Primária:** ${e.sourceLabel || ''}`,
          `- **Guarda-corpo Teológico:** ${e.theologyGuardrail || ''}`,
          ''
        ].join('\n'))
      ].join('\n');
      downloadTextFile('coram-deo-backlog.md', md, 'text/markdown');
      showToast('Backlog exportado em Markdown.');
    });
  }

  await render();
}
