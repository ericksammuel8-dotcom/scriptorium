// Formação Espiritual, Pais do Deserto, Enciclopédia Temática & Orações Históricas
import { dbGetAll, dbPut, dbDelete } from '../core/db.js';
import { uid, esc, showToast } from '../core/utils.js';

const FORMATION_TRACKS = [
  {
    id: 'deserto',
    label: 'Pais do Deserto & Vigilância do Coração',
    eyebrow: 'Séc. IV–V · Egito, Síria e Gália',
    summary: 'O combate interior contra a acédia, a dispersão mental e os pensamentos invasivos; o exame escrito da alma (Antão do Deserto), a oração incessante enraizada nos Salmos (Sl 70.1) e a sobriedade do coração.',
    discernment: 'Perspectiva Reformada: Acolhemos a profundidade psicológica e a disciplina de oração dos Pais do Deserto, rejeitando qualquer tendência semipelagiana de autossuficiência e fundamentando toda mortificação na graça soberana em Cristo.',
    workIds: ['src_abba_moses_basket', 'src_abba_macarius_dead', 'src_athanasius_life_antony', 'src_cassian_acedia', 'src_cassian_conferences_prayer']
  },
  {
    id: 'monastica',
    label: 'Patrística, Monasticismo & Presença de Deus',
    eyebrow: 'Séc. IV–XVII · Graça Soberana, Regra e Cotidiano',
    summary: 'Dependência radical da graça em Agostinho ("Dá o que ordenas"), ritmo sustentável de oração e trabalho (Bento), humildade intelectual (Kempis) e comunhão contínua com Deus nas tarefas ordinárias (Irmão Lourenço).',
    discernment: 'Perspectiva Reformada: A espiritualidade patrística e monástica lembra a importância de regra de vida, silêncio e humildade, enquanto a Reforma resgata que toda vocação legítima é lugar santo de serviço Coram Deo.',
    workIds: ['src_augustine_confessions_x29', 'src_benedict_rule_prologue', 'src_anselm_proslogion_1', 'src_kempis_imitation_1', 'src_lawrence_presence_letters']
  },
  {
    id: 'puritana',
    label: 'Piedade Reformada & Puritanismo',
    eyebrow: 'Séc. XVI–XVIII · Wittenberg, Genebra, Inglaterra e Nova Inglaterra',
    summary: 'União inseparável entre exegese rigorosa e piedade ardente: fé viva em Lutero (Prefácio a Romanos), conhecimento de Deus em Calvino, contentamento em Burroughs, mortificação do pecado em Owen, meditação celestial em Baxter e santas afeições em Edwards.',
    discernment: 'Perspectiva Reformada: Mostra o equilíbrio maduro entre doutrina sólida (cabeça), afeições ordenadas pela Palavra (coração) e obediência concreta (mãos).',
    workIds: ['src_luther_preface_romans', 'src_calvin_institutes_1_1', 'src_burroughs_contentment', 'src_owen_mortification_2', 'src_baxter_saints_rest_meditation', 'src_edwards_affections_1']
  }
];

export async function renderEncyclopedia(container, ctx) {
  let tab = 'formation'; // 'formation' | 'themes' | 'prayers'
  let activeTrackId = FORMATION_TRACKS[0].id;
  let activeThemeId = ctx.spiritualThemes[0]?.id || 'oracao';

  async function render() {
    const [prayers, notes, journal, works] = await Promise.all([
      dbGetAll('prayers'),
      dbGetAll('notes'),
      dbGetAll('spiritualJournal'),
      dbGetAll('theologicalWorks')
    ]);

    const worksMap = new Map(works.map((w) => [w.id, w]));

    container.innerHTML = `
      <section class="page-header">
        <div>
          <div class="page-eyebrow">Formação Espiritual Histórica · Acervo Coram Deo</div>
          <h1>Formação Espiritual, Pais do Deserto &amp; Orações</h1>
          <p class="page-lead">
            Trilhas guiadas com fontes primárias bilíngues (Pais do Deserto, Espiritualidade Monástica e Puritanismo),
            enciclopédia temática da vida espiritual e biblioteca de orações históricas.
          </p>
        </div>
        <div class="row">
          <a href="#/active" class="btn btn-primary btn-sm">Abrir Diário Espiritual</a>
        </div>
      </section>

      <div class="tabs">
        <button type="button" class="tab-btn ${tab === 'formation' ? 'active' : ''}" data-tab="formation">
          Formação Espiritual &amp; Pais do Deserto
        </button>
        <button type="button" class="tab-btn ${tab === 'themes' ? 'active' : ''}" data-tab="themes">
          Enciclopédia Temática (${ctx.spiritualThemes.length} temas)
        </button>
        <button type="button" class="tab-btn ${tab === 'prayers' ? 'active' : ''}" data-tab="prayers">
          Orações Históricas (${prayers.length})
        </button>
      </div>

      <div id="enc-panel"></div>
    `;

    const panel = container.querySelector('#enc-panel');

    if (tab === 'formation') {
      const track = FORMATION_TRACKS.find((t) => t.id === activeTrackId) || FORMATION_TRACKS[0];
      const trackWorks = track.workIds.map((id) => worksMap.get(id)).filter(Boolean);

      panel.innerHTML = `
        <div class="row" style="margin-bottom:1.25rem; flex-wrap:wrap; gap:0.5rem;">
          ${FORMATION_TRACKS.map((tr) => `
            <button type="button" class="btn btn-sm ${tr.id === track.id ? 'btn-primary' : ''} track-chip-btn" data-track="${esc(tr.id)}">
              ${esc(tr.label)}
            </button>
          `).join('')}
        </div>

        <article class="card" style="margin-bottom:1.25rem; border-left:3px solid var(--accent);">
          <div class="page-eyebrow" style="margin-bottom:0.25rem;">${esc(track.eyebrow)}</div>
          <h2 style="margin:0 0 0.5rem;">${esc(track.label)}</h2>
          <p class="reading-text" style="margin:0 0 0.75rem;">${esc(track.summary)}</p>
          <div class="card-subtle" style="font-size:0.86rem;">
            <strong>${esc(track.discernment.split(':')[0])}:</strong>${esc(track.discernment.slice(track.discernment.indexOf(':') + 1))}
          </div>
        </article>

        <div class="stack">
          ${trackWorks.map((w) => `
            <article class="card">
              <div class="card-header">
                <div>
                  <div class="row" style="gap:0.4rem; margin-bottom:0.35rem; flex-wrap:wrap;">
                    <span class="badge badge-confessional">${esc(w.author)}</span>
                    <span class="badge badge-neutral">${esc(w.era || '')}</span>
                    <span class="badge badge-scripture">${esc(w.licenseType || 'Domínio Público')}</span>
                  </div>
                  <h3 style="margin:0; font-size:1.18rem;">${esc(w.title)}</h3>
                </div>
                ${w.sourceUrl ? `<a href="${esc(w.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">Fonte CCEL ↗</a>` : ''}
              </div>

              <div class="reading-text" style="white-space:pre-line; margin-bottom:0.85rem;">${esc(w.translationText || w.originalText || '')}</div>

              ${w.originalText && w.translationText ? `
                <details class="study-section-item" style="margin-bottom:0.75rem;">
                  <summary><span>Ver texto de referência em inglês (Domínio Público — ${esc(w.edition || 'CCEL')})</span></summary>
                  <div class="study-section-body reading-text" style="white-space:pre-line;">${esc(w.originalText)}</div>
                </details>
              ` : ''}

              ${w.commentary ? `
                <div class="card-subtle" style="font-size:0.85rem; margin-bottom:0.75rem;">
                  ${esc(w.commentary)}
                </div>
              ` : ''}

              <div class="row-between" style="flex-wrap:wrap; gap:0.5rem;">
                <div class="row" style="gap:0.35rem; flex-wrap:wrap;">
                  ${(w.biblicalRefs || []).map((r) => `<span class="badge badge-neutral">${esc(r)}</span>`).join('')}
                </div>
                <a href="#/active" class="btn btn-sm">Anotar aplicação no Diário →</a>
              </div>
            </article>
          `).join('')}
        </div>
      `;

      panel.querySelectorAll('.track-chip-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTrackId = btn.dataset.track;
          render();
        });
      });
    } else if (tab === 'themes') {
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
        <div class="row" style="margin-bottom:1.25rem; flex-wrap:wrap; gap:0.45rem;">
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
                <button type="button" class="btn btn-sm btn-danger del-prayer-btn" style="margin-top:0.5rem;">Excluir</button>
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
        showToast('Oração histórica salva na biblioteca.');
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
