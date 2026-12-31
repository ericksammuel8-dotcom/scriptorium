// Módulo — Teologia e Movimentos do Século XXI (Prosperidade, Domínio/NAR, Liberalismo, Teísmo Aberto, etc.)
import { dbGetAll, dbPut } from '../core/db.js';
import { uid, esc, showToast } from '../core/utils.js';

export async function renderCentury21(container, ctx) {
  const movements = ctx.century21Movements || [];
  const categories = [...new Set(movements.map((m) => m.category))];
  const allNotes = await dbGetAll('notes');

  let search = '';
  let catFilter = 'ALL';

  function render() {
    const filtered = movements.filter((m) => {
      if (catFilter !== 'ALL' && m.category !== catFilter) return false;
      if (search) {
        const hay = `${m.name} ${m.category} ${m.origin} ${m.exegeticalAnalysis} ${m.reformedAssessment}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    container.innerHTML = `
      <section class="page-header">
        <div>
          <div class="page-eyebrow">Discernimento Teológico Contemporâneo · Sola Scriptura</div>
          <h1>Teologia &amp; Movimentos do Século XXI</h1>
          <p class="page-lead">
            Mapeamento crítico e intelectualmente honesto das principais correntes teológicas contemporâneas —
            Teologia da Prosperidade, Teologia do Domínio (NAR / 7 Montes), Liberalismo, Libertação, Teísmo Aberto,
            Nova Perspectiva sobre Paulo, Desconstrução e Retorno à Grande Tradição.
          </p>
        </div>
      </section>

      <div class="card-subtle" style="margin-bottom:1.25rem; font-size:0.86rem;">
        <strong>Critério Editorial:</strong> Cada movimento é descrito sem caricaturas quanto às suas raízes e teses reais,
        confrontado com a exegese contextual das passagens bíblicas invocadas e avaliado à luz da Escritura e da tradição reformada histórica.
      </div>

      <div class="toolbar">
        <input id="c21-search" type="search" value="${esc(search)}" placeholder="Buscar movimento, tema ou passagem (ex.: Domínio, Prosperidade, Ml 3.10)…" />
        <select id="c21-cat">
          <option value="ALL">Todas as correntes (${movements.length})</option>
          ${categories.map((c) => `<option value="${esc(c)}" ${catFilter === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
      </div>

      <div class="stack">
        ${filtered.map((m, idx) => {
          const personalNotes = allNotes.filter((n) => (n.tags || []).includes(`c21:${m.id}`));
          return `
            <details class="study-section-item" ${idx < 2 ? 'open' : ''}>
              <summary>
                <div>
                  <strong style="font-family:var(--font-display); font-size:1.22rem;">${esc(m.name)}</strong>
                  <div class="field-hint">${esc(m.category)}</div>
                </div>
                <span class="badge badge-confessional">${personalNotes.length} nota(s)</span>
              </summary>
              <div class="study-section-body stack">
                <div>
                  <span class="badge badge-neutral" style="margin-bottom:0.35rem;">Origem e Contexto Histórico</span>
                  <p class="reading-text" style="font-size:0.95rem; margin-bottom:0;">${esc(m.origin)}</p>
                </div>

                <div class="grid-2">
                  <div class="card-subtle">
                    <h3 style="margin-bottom:0.45rem;">Teses e Ênfases Centrais</h3>
                    <ul style="margin:0; padding-left:1.2rem; font-size:0.88rem; color:var(--ink-secondary);">
                      ${(m.coreClaims || []).map((c) => `<li style="margin-bottom:0.35rem;">${esc(c)}</li>`).join('')}
                    </ul>
                  </div>
                  <div class="card-subtle">
                    <h3 style="margin-bottom:0.45rem;">Passagens Frequentemente Invocadas</h3>
                    <ul style="margin:0; padding-left:1.2rem; font-size:0.88rem; color:var(--ink-secondary);">
                      ${(m.frequentlyCitedTexts || []).map((t) => `<li style="margin-bottom:0.35rem;">${esc(t)}</li>`).join('')}
                    </ul>
                  </div>
                </div>

                <div>
                  <span class="badge badge-scripture" style="margin-bottom:0.35rem;">Análise Exegética no Contexto Canônico</span>
                  <p class="reading-text" style="font-size:0.95rem; margin-bottom:0;">${esc(m.exegeticalAnalysis)}</p>
                </div>

                <div>
                  <span class="badge badge-confessional" style="margin-bottom:0.35rem;">Avaliação Reformada Equilibrada</span>
                  <p class="reading-text" style="font-size:0.95rem; margin-bottom:0;">${esc(m.reformedAssessment)}</p>
                </div>

                <div class="card-subtle">
                  <strong style="font-size:0.82rem; display:block; margin-bottom:0.3rem;">Referências para Aprofundamento:</strong>
                  <ul style="margin:0; padding-left:1.2rem; font-size:0.83rem; color:var(--ink-muted);">
                    ${(m.studyReferences || []).map((r) => `<li>${esc(r)}</li>`).join('')}
                  </ul>
                </div>

                <div class="card-subtle" data-mov-id="${esc(m.id)}">
                  <strong style="font-size:0.82rem; display:block; margin-bottom:0.4rem;">Suas Anotações de Estudo sobre este Movimento</strong>
                  ${personalNotes.map((n) => `
                    <div style="margin-bottom:0.45rem; padding-bottom:0.45rem; border-bottom:1px solid var(--border); font-size:0.88rem;">
                      ${esc(n.content)}
                    </div>
                  `).join('')}
                  <div class="row">
                    <input type="text" class="c21-note-input" placeholder="Registrar observação, debate ou passagem relacionada (salva no Caderno Exegético)…" style="flex:1;" />
                    <button type="button" class="btn btn-sm btn-primary c21-save-note-btn">Salvar nota</button>
                  </div>
                </div>
              </div>
            </details>
          `;
        }).join('')}
      </div>
    `;

    container.querySelector('#c21-search').addEventListener('input', (e) => {
      search = e.target.value.trim().toLowerCase();
      render();
    });

    container.querySelector('#c21-cat').addEventListener('change', (e) => {
      catFilter = e.target.value;
      render();
    });

    container.querySelectorAll('[data-mov-id]').forEach((box) => {
      const movId = box.dataset.movId;
      const mov = movements.find((x) => x.id === movId);
      box.querySelector('.c21-save-note-btn').addEventListener('click', async () => {
        const input = box.querySelector('.c21-note-input');
        const text = input.value.trim();
        if (!text) return;
        const saved = await dbPut('notes', {
          id: uid('note'),
          title: `Século XXI — ${mov.name}`,
          reference: 'Teologia Contemporânea',
          epistemicLayer: 'interpretacao',
          tags: ['seculo-21', `c21:${mov.id}`],
          sourceCitation: 'Estudo pessoal no módulo Teologia do Século XXI',
          content: text
        });
        allNotes.unshift(saved);
        showToast('Anotação salva no Caderno Exegético e vinculada ao movimento.');
        render();
      });
    });
  }

  render();
}
