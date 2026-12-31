// Enciclopédia Temática da Vida Espiritual & Biblioteca de Orações Históricas
import { dbGetAll, dbPut, dbDelete } from '../core/db.js';
import { uid, esc, showToast } from '../core/utils.js';

export async function renderEncyclopedia(container, ctx) {
  let tab = 'themes'; // 'themes' | 'prayers'
  let activeThemeId = ctx.spiritualThemes[0]?.id || 'oracao';

  async function render() {
    const [prayers, notes, journal, works] = await Promise.all([
      dbGetAll('prayers'),
      dbGetAll('notes'),
      dbGetAll('spiritualJournal'),
      dbGetAll('theologicalWorks')
    ]);

    container.innerHTML = `
      <section class="page-header">
        <div>
          <div class="page-eyebrow">Vida Espiritual Histórica · Acervo Coram Deo</div>
          <h1>Enciclopédia Espiritual &amp; Orações Históricas</h1>
          <p class="page-lead">
            Navegue pelos grandes temas da vida espiritual — cruzando Escritura, autores históricos, obras primárias e diário pessoal —
            e preserve orações históricas com fonte e edição.
          </p>
        </div>
      </section>

      <div class="tabs">
        <button type="button" class="tab-btn ${tab === 'themes' ? 'active' : ''}" data-tab="themes">
          Enciclopédia Temática (${ctx.spiritualThemes.length} temas)
        </button>
        <button type="button" class="tab-btn ${tab === 'prayers' ? 'active' : ''}" data-tab="prayers">
          Biblioteca de Orações Históricas (${prayers.length})
        </button>
      </div>

      <div id="enc-panel"></div>
    `;

    const panel = container.querySelector('#enc-panel');

    if (tab === 'themes') {
      const theme = ctx.spiritualThemes.find((t) => t.id === activeThemeId) || ctx.spiritualThemes[0];
      const tName = theme.name.toLowerCase();
      const relatedNotes = notes.filter((n) =>
        (n.tags || []).some((tg) => tg.toLowerCase().includes(tName)) ||
        `${n.title} ${n.content}`.toLowerCase().includes(tName)
      );
      const relatedJournal = journal.filter((j) => j.themeId === theme.id);
      const relatedWorks = works.filter((w) =>
        (w.themes || []).some((th) => th.toLowerCase().includes(tName)) ||
        `${w.title} ${w.commentary}`.toLowerCase().includes(tName)
      );

      panel.innerHTML = `
        <div class="row" style="margin-bottom:1.25rem;">
          ${ctx.spiritualThemes.map((t) => `
            <button type="button" class="btn btn-sm ${t.id === theme.id ? 'btn-primary' : ''} theme-chip-btn" data-tid="${esc(t.id)}">
              ${esc(t.name)}
            </button>
          `).join('')}
        </div>

        <article class="card" style="margin-bottom:1.25rem;">
          <div class="row-between">
            <h2>${esc(theme.name)}</h2>
            <span class="badge badge-confessional mono">${esc(theme.latinOrGreek)}</span>
          </div>
          <p class="reading-text">${esc(theme.focus)}</p>
        </article>

        <div class="grid-3">
          <section class="card">
            <div class="card-header"><h3>Notas Exegéticas (${relatedNotes.length})</h3></div>
            ${relatedNotes.length ? relatedNotes.map((n) => `<div class="card-subtle" style="margin-bottom:0.5rem;"><strong>${esc(n.title)}</strong><div class="field-hint">${esc(n.reference || '')}</div></div>`).join('') : `<p class="field-hint">Use a tag <span class="mono">${esc(tName)}</span> no Caderno Exegético para vincular notas aqui.</p>`}
          </section>
          <section class="card">
            <div class="card-header"><h3>Obras Relacionadas (${relatedWorks.length})</h3></div>
            ${relatedWorks.length ? relatedWorks.map((w) => `<div class="card-subtle" style="margin-bottom:0.5rem;"><strong>${esc(w.title)}</strong><div class="field-hint">${esc(w.author)} · ${esc(w.era || '')}</div></div>`).join('') : `<p class="field-hint">Cataloge obras sobre ${esc(theme.name)} na Biblioteca Teológica.</p>`}
          </section>
          <section class="card">
            <div class="card-header"><h3>Diário Espiritual (${relatedJournal.length})</h3></div>
            ${relatedJournal.length ? relatedJournal.map((j) => `<div class="card-subtle" style="margin-bottom:0.5rem;"><strong>${esc(j.reference || j.date)}</strong><p style="font-size:0.84rem; margin:0.2rem 0 0;">${esc((j.reflection || '').slice(0, 110))}…</p></div>`).join('') : `<p class="field-hint">Registre reflexões com o tema ${esc(theme.name)} no Diário Espiritual.</p>`}
          </section>
        </div>
      `;

      panel.querySelectorAll('.theme-chip-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeThemeId = btn.dataset.tid;
          render();
        });
      });
    } else {
      panel.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <form id="prayer-form" class="card">
            <div class="card-header"><h2>Catalogar Oração Histórica</h2></div>
            <div class="field">
              <label for="p-title">Título da oração</label>
              <input id="p-title" type="text" required placeholder="Ex.: Oração matinal / Coleta litúrgica" />
            </div>
            <div class="grid-2">
              <div class="field">
                <label for="p-author">Autor / Tradição</label>
                <input id="p-author" type="text" placeholder="Ex.: Agostinho, Calvino, Puritana, Liturgia Antiga" />
              </div>
              <div class="field">
                <label for="p-era">Época</label>
                <input id="p-era" type="text" placeholder="Ex.: séc. IV / séc. XVII" />
              </div>
            </div>
            <div class="grid-2">
              <div class="field">
                <label for="p-source">Fonte e edição</label>
                <input id="p-source" type="text" placeholder="Ex.: Livro de Oração / Coletânea em DP" />
              </div>
              <div class="field">
                <label for="p-lic">Licença</label>
                <input id="p-lic" type="text" value="Domínio Público" />
              </div>
            </div>
            <div class="field">
              <label for="p-text">Texto da oração (preservando fonte)</label>
              <textarea id="p-text" rows="5" required placeholder="Texto integral verificado…"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Salvar na biblioteca de orações</button>
          </form>

          <div class="stack">
            ${prayers.length ? prayers.map((p) => `
              <article class="card" data-pid="${esc(p.id)}">
                <div class="row-between" style="margin-bottom:0.4rem;">
                  <h3>${esc(p.title)}</h3>
                  <span class="badge badge-confessional">${esc(p.era || 'Histórica')}</span>
                </div>
                <div class="field-hint" style="margin-bottom:0.6rem;">
                  ${esc(p.author || 'Anônimo')} · Fonte: ${esc(p.sourceEdition || '—')} · ${esc(p.license || '—')}
                  ${p.sourceUrl ? ` · <a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener noreferrer">Fonte ↗</a>` : ''}
                </div>
                ${p.translationText ? `
                  <div class="editorial-quote" style="white-space:pre-wrap; margin-bottom:0.65rem;">${esc(p.translationText)}</div>
                  <details class="study-section-item"><summary><span>Texto na edição em inglês (Domínio Público)</span></summary><div class="study-section-body reading-text" style="white-space:pre-wrap;">${esc(p.originalText)}</div></details>
                ` : `
                  <div class="editorial-quote" style="white-space:pre-wrap; margin-bottom:0.65rem;">${esc(p.originalText)}</div>
                `}
                <button type="button" class="btn btn-sm btn-danger del-prayer-btn">Excluir</button>
              </article>
            `).join('') : `<div class="empty-state"><h3>Nenhuma oração histórica catalogada</h3><p>Preserve orações reais da tradição cristã com autoria, fonte e licença.</p></div>`}
          </div>
        </div>
      `;

      panel.querySelector('#prayer-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await dbPut('prayers', {
          id: uid('pry'),
          title: panel.querySelector('#p-title').value.trim(),
          author: panel.querySelector('#p-author').value.trim(),
          era: panel.querySelector('#p-era').value.trim(),
          sourceEdition: panel.querySelector('#p-source').value.trim(),
          license: panel.querySelector('#p-lic').value.trim(),
          originalText: panel.querySelector('#p-text').value.trim()
        });
        showToast('Oração histórica catalogada.');
        render();
      });

      panel.querySelectorAll('.del-prayer-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await dbDelete('prayers', btn.closest('[data-pid]').dataset.pid);
          render();
        });
      });
    }

    container.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        tab = btn.dataset.tab;
        render();
      });
    });
  }

  render();
}
