// Módulos 3 e 4 — Biblioteca dos 66 Livros & Estudo Profundo (20 Seções Obrigatórias + Perícopes)
import { dbGet, dbGetAll, dbPut } from '../core/db.js';
import { bookStudyToMarkdown } from '../core/backup.js';
import { socraticTutor } from '../core/ai-adapter.js';
import { uid, esc, STUDY_STATUS, downloadTextFile, showToast } from '../core/utils.js';

export async function renderBibleLibrary(container, ctx) {
  const studies = await dbGetAll('bookStudies');
  const studyMap = new Map(studies.map((s) => [s.id, s]));

  const sections = [...new Set(ctx.books.map((b) => b.section))];

  container.innerHTML = `
    <section class="page-header">
      <div>
        <div class="page-eyebrow">Módulo 3 · Cânon Bíblico Completo</div>
        <h1>Biblioteca dos 66 Livros</h1>
        <p class="page-lead">
          Cada livro dispõe das 20 seções obrigatórias de investigação histórica, literária, exegética,
          teológica e canônica, além do estudo estruturado por capítulo e perícope.
        </p>
      </div>
    </section>

    <div class="toolbar">
      <input id="bible-search" type="search" placeholder="Filtrar por nome ou abreviação (ex.: Romanos, Gn, Salmos)…" />
      <select id="bible-testament">
        <option value="ALL">Todos os Testamentos (66)</option>
        <option value="AT">Antigo Testamento (39)</option>
        <option value="NT">Novo Testamento (27)</option>
      </select>
      <select id="bible-section">
        <option value="ALL">Todas as seções canônicas</option>
        ${sections.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}
      </select>
      <select id="bible-status">
        <option value="ALL">Todos os status</option>
        <option value="em_estudo">Em estudo profundo</option>
        <option value="revisao">Em revisão</option>
        <option value="concluido">Síntese concluída</option>
        <option value="nao_iniciado">Não iniciado</option>
      </select>
    </div>

    <div id="books-grid" class="books-grid"></div>
  `;

  const gridEl = container.querySelector('#books-grid');
  const searchEl = container.querySelector('#bible-search');
  const testEl = container.querySelector('#bible-testament');
  const secEl = container.querySelector('#bible-section');
  const statEl = container.querySelector('#bible-status');

  function paint() {
    const q = searchEl.value.trim().toLowerCase();
    const t = testEl.value;
    const sec = secEl.value;
    const stFilter = statEl.value;

    const filtered = ctx.books.filter((b) => {
      const st = studyMap.get(b.id);
      const status = st?.status || 'nao_iniciado';
      if (t !== 'ALL' && b.testament !== t) return false;
      if (sec !== 'ALL' && b.section !== sec) return false;
      if (stFilter !== 'ALL' && status !== stFilter) return false;
      if (q && !b.name.toLowerCase().includes(q) && !b.abbr.toLowerCase().includes(q)) return false;
      return true;
    });

    gridEl.innerHTML = filtered.map((b) => {
      const st = studyMap.get(b.id);
      const filled = st ? Object.values(st.sections || {}).filter((v) => v && v.trim()).length : 0;
      const pct = Math.round((filled / 20) * 100);
      const status = st?.status || 'nao_iniciado';
      return `
        <a href="#/book/${b.id}" class="book-tile">
          <div>
            <div class="book-tile-top">
              <span>${b.order}. ${b.testament}</span>
              <span>${b.chapters} cap.</span>
            </div>
            <div class="book-tile-name">${esc(b.name)}</div>
            <div class="book-tile-meta">${esc(b.section)}</div>
          </div>
          <div style="margin-top:0.6rem;">
            <div class="row-between" style="font-size:0.72rem; color:var(--ink-muted);">
              <span>${esc(STUDY_STATUS[status])}</span>
              <span>${filled}/20</span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
        </a>
      `;
    }).join('');
  }

  [searchEl, testEl, secEl, statEl].forEach((el) => el.addEventListener('input', paint));
  paint();
}

export async function renderBookStudy(container, ctx, bookId) {
  const book = ctx.books.find((b) => b.id === bookId);
  if (!book) {
    container.innerHTML = `<div class="empty-state"><h3>Livro não encontrado</h3><a href="#/bible" class="btn">Voltar à biblioteca</a></div>`;
    return;
  }

  let study = (await dbGet('bookStudies', book.id)) || {
    id: book.id,
    status: 'nao_iniciado',
    sections: {},
    pericopes: []
  };

  let activeTab = 'sections';

  function render() {
    const filled = ctx.studySectionsSchema.filter((s) => study.sections?.[s.key]?.trim()).length;
    const pct = Math.round((filled / ctx.studySectionsSchema.length) * 100);
    const socraticPrompts = socraticTutor.buildLocalSocraticPrompts({ reference: book.name });
    const bookCommentaries = (ctx.biblicalCommentaries || []).filter((c) => c.bookId === book.id);
    const refGuide = (ctx.bookGuides || []).find((g) => g.id === book.id) || null;
    const guideCount = refGuide
      ? ctx.studySectionsSchema.filter((s) => refGuide.sections?.[s.key]?.trim()).length
      : 0;

    container.innerHTML = `
      <section class="page-header">
        <div>
          <div class="page-eyebrow">
            <a href="#/bible">Biblioteca dos 66 Livros</a> · ${book.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'} · ${esc(book.section)}
          </div>
          <h1>${esc(book.name)} <span style="font-weight:400; color:var(--ink-muted); font-size:0.65em;">(${esc(book.abbr)} · ${book.chapters} capítulos)</span></h1>
          <div class="row" style="margin-top:0.5rem;">
            <select id="book-status-select" style="width:auto;">
              ${Object.entries(STUDY_STATUS).map(([k, label]) =>
                `<option value="${k}" ${study.status === k ? 'selected' : ''}>${esc(label)}</option>`
              ).join('')}
            </select>
            <span class="badge badge-neutral">${filled}/20 seções no seu estudo (${pct}%)</span>
            <span class="badge badge-neutral">${(study.pericopes || []).length} perícopes</span>
            ${guideCount ? `<span class="badge badge-confessional">Guia Base: ${guideCount} seções prontas</span>` : ''}
          </div>
        </div>
        <div class="row">
          <a href="#/reader/${esc(book.id)}/1" class="btn">Ler na Bíblia Offline</a>
          <button type="button" id="save-book-btn" class="btn btn-primary">Salvar estudo</button>
          <button type="button" id="export-book-md-btn" class="btn">Exportar Markdown</button>
        </div>
      </section>

      <div class="tabs">
        <button type="button" class="tab-btn ${activeTab === 'sections' ? 'active' : ''}" data-tab="sections">
          20 Seções Obrigatórias (${filled}/20)
        </button>
        <button type="button" class="tab-btn ${activeTab === 'pericopes' ? 'active' : ''}" data-tab="pericopes">
          Capítulos &amp; Perícopes (${(study.pericopes || []).length})
        </button>
        <button type="button" class="tab-btn ${activeTab === 'commentaries' ? 'active' : ''}" data-tab="commentaries">
          Comentários Clássicos (${bookCommentaries.length})
        </button>
        <button type="button" class="tab-btn ${activeTab === 'socratic' ? 'active' : ''}" data-tab="socratic">
          Roteiro Socrático (Offline)
        </button>
      </div>

      <div id="book-tab-panel"></div>
    `;

    const panel = container.querySelector('#book-tab-panel');

    if (activeTab === 'sections') {
      panel.innerHTML = `
        <div class="card-subtle row-between" style="margin-bottom:1rem; font-size:0.84rem; flex-wrap:wrap; gap:0.6rem;">
          <div>
            <strong>Guia de Estudo Pré-Abastecido:</strong> Este livro já possui guia histórico-teológico de referência (orientação reformada) pronto para consulta. Você pode lê-lo diretamente abaixo ou importá-lo para editar e personalizar com suas próprias pesquisas.
          </div>
          ${refGuide ? `<button type="button" id="load-guide-btn" class="btn btn-sm btn-primary">Carregar Guia Base nas Caixas Editáveis</button>` : ''}
        </div>
        ${ctx.studySectionsSchema.map((sec, idx) => {
          const val = study.sections?.[sec.key] || '';
          const guideVal = refGuide?.sections?.[sec.key] || '';
          const hasUserContent = val.trim().length > 0;
          const hasGuideOnly = !hasUserContent && guideVal.trim().length > 0;
          return `
            <details class="study-section-item" ${idx < 3 ? 'open' : ''}>
              <summary>
                <span><strong>${sec.number}.</strong> ${esc(sec.label)}</span>
                <span class="badge ${hasUserContent ? 'badge-application' : (hasGuideOnly ? 'badge-confessional' : 'badge-neutral')}">
                  ${hasUserContent ? 'No seu estudo' : (hasGuideOnly ? 'Guia Base pronto' : 'Em aberto')}
                </span>
              </summary>
              <div class="study-section-body">
                ${hasGuideOnly ? `
                  <div class="card-subtle" style="margin-bottom:0.7rem; border-left:3px solid var(--gold);">
                    <div class="eyebrow" style="margin-bottom:0.25rem;">Guia Base Scriptorium (Referência)</div>
                    <div class="reading-text" style="font-size:0.95rem; white-space:pre-line;">${esc(guideVal)}</div>
                  </div>
                ` : ''}
                <p class="field-hint" style="margin-bottom:0.5rem;">${esc(sec.prompt)}</p>
                <textarea class="book-section-textarea" data-sec-key="${esc(sec.key)}" rows="5" placeholder="Registre aqui sua pesquisa com fontes verificáveis…">${esc(val)}</textarea>
              </div>
            </details>
          `;
        }).join('')}
      `;

      const loadGuideBtn = panel.querySelector('#load-guide-btn');
      if (loadGuideBtn && refGuide) {
        loadGuideBtn.addEventListener('click', async () => {
          study.sections = study.sections || {};
          for (const [k, v] of Object.entries(refGuide.sections || {})) {
            if (!study.sections[k] || !study.sections[k].trim()) {
              study.sections[k] = v;
            }
          }
          if (study.status === 'nao_iniciado') study.status = 'em_estudo';
          await dbPut('bookStudies', study);
          showToast(`Guia Base de ${book.name} carregado no seu estudo pessoal.`);
          render();
        });
      }

      panel.querySelectorAll('.book-section-textarea').forEach((ta) => {
        ta.addEventListener('input', () => {
          study.sections = study.sections || {};
          study.sections[ta.dataset.secKey] = ta.value;
        });
      });
    } else if (activeTab === 'pericopes') {
      panel.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <form id="pericope-form" class="card">
            <div class="card-header"><h3>Nova Perícope / Capítulo</h3></div>
            <div class="grid-2">
              <div class="field">
                <label for="peri-ref">Referência</label>
                <input id="peri-ref" type="text" required placeholder="Ex.: ${esc(book.abbr)} 1.1–17" />
              </div>
              <div class="field">
                <label for="peri-title">Título da perícope</label>
                <input id="peri-title" type="text" placeholder="Ex.: Prólogo / Saudação" />
              </div>
            </div>
            <div class="field">
              <label for="peri-trans">Tradução e licença do texto (se colar trecho)</label>
              <input id="peri-trans" type="text" placeholder="Ex.: Almeida 1914 (Domínio Público) ou uso pessoal" />
            </div>
            <div class="field">
              <label for="peri-text">Texto bíblico (camada: Texto Bíblico)</label>
              <textarea id="peri-text" rows="3" placeholder="Cole aqui a passagem ou deixe em branco para estudar com sua Bíblia impressa."></textarea>
            </div>
            <div class="field">
              <label for="peri-obs">Observação, estrutura e exegese (camada: Interpretação)</label>
              <textarea id="peri-obs" rows="4" placeholder="Estrutura, termos-chave, contexto imediato e argumentos."></textarea>
            </div>
            <div class="field">
              <label for="peri-app">Aplicação e oração (camada: Aplicação Pessoal)</label>
              <textarea id="peri-app" rows="3" placeholder="Implicações para a fé, adoração e obediência."></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Adicionar perícope</button>
          </form>

          <div class="stack">
            ${(study.pericopes || []).length ? study.pericopes.map((p) => `
              <article class="card" data-peri-id="${esc(p.id)}">
                <div class="row-between" style="margin-bottom:0.5rem;">
                  <div>
                    <h3>${esc(p.reference)}${p.title ? ` — ${esc(p.title)}` : ''}</h3>
                    ${p.translation ? `<span class="badge badge-scripture">${esc(p.translation)}</span>` : ''}
                  </div>
                  <button type="button" class="btn btn-sm btn-danger del-peri-btn">Remover</button>
                </div>
                ${p.biblicalText ? `<div class="editorial-quote" style="margin-bottom:0.65rem;">${esc(p.biblicalText)}</div>` : ''}
                ${p.observation ? `<p class="reading-text" style="font-size:0.96rem;"><strong>Exegese:</strong> ${esc(p.observation)}</p>` : ''}
                ${p.application ? `<p style="font-size:0.88rem; color:var(--forest);"><strong>Aplicação:</strong> ${esc(p.application)}</p>` : ''}
              </article>
            `).join('') : `
              <div class="empty-state">
                <h3>Nenhuma perícope registrada para ${esc(book.name)}</h3>
                <p>Divida o livro em unidades literárias naturais e registre cada estudo com calma.</p>
              </div>
            `}
          </div>
        </div>
      `;

      panel.querySelector('#pericope-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const ref = panel.querySelector('#peri-ref').value.trim();
        if (!ref) return;
        study.pericopes = [
          ...(study.pericopes || []),
          {
            id: uid('peri'),
            reference: ref,
            title: panel.querySelector('#peri-title').value.trim(),
            translation: panel.querySelector('#peri-trans').value.trim(),
            biblicalText: panel.querySelector('#peri-text').value.trim(),
            observation: panel.querySelector('#peri-obs').value.trim(),
            application: panel.querySelector('#peri-app').value.trim(),
            createdAt: new Date().toISOString()
          }
        ];
        if (study.status === 'nao_iniciado') study.status = 'em_estudo';
        study = await dbPut('bookStudies', study);
        showToast('Perícope salva no livro.');
        render();
      });

      panel.querySelectorAll('.del-peri-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const pid = btn.closest('[data-peri-id]').dataset.periId;
          study.pericopes = (study.pericopes || []).filter((p) => p.id !== pid);
          study = await dbPut('bookStudies', study);
          showToast('Perícope removida.');
          render();
        });
      });
    } else if (activeTab === 'commentaries') {
      const bookAcad = (ctx.academicCommentariesGuide || []).filter((a) => a.bookId === book.id || a.bookId === 'ALL');
      panel.innerHTML = `
        <div class="stack">
          ${bookCommentaries.length ? bookCommentaries.map((c) => `
            <article class="card">
              <div class="row-between" style="margin-bottom:0.4rem;">
                <div class="row">
                  <span class="badge badge-scripture">${esc(c.reference)}</span>
                  <span class="badge badge-confessional">${esc(c.author)} (${esc(c.era)})</span>
                </div>
                <a href="${esc(c.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">Fonte CCEL ↗</a>
              </div>
              <h3>${esc(c.title)}</h3>
              <div class="field-hint" style="margin-bottom:0.65rem;">${esc(c.edition)} · ${esc(c.license)}</div>
              <details class="study-section-item" open>
                <summary><span>Tradução para o Português</span><span class="badge badge-interpretation">Tradução</span></summary>
                <div class="study-section-body reading-text" style="white-space:pre-wrap;">${esc(c.translationText)}</div>
              </details>
              <details class="study-section-item">
                <summary><span>Texto na Edição em Inglês (Domínio Público)</span><span class="badge badge-scripture">Fonte Primária</span></summary>
                <div class="study-section-body reading-text" style="white-space:pre-wrap;">${esc(c.originalText)}</div>
              </details>
            </article>
          `).join('') : `
            <div class="card-subtle">
              <strong>Domínio Público:</strong> Ainda não há comentário clássico embutido para ${esc(book.name)}. Use a Seção 17 ou a aba Biblioteca &amp; Comentários para catalogar fontes.
            </div>
          `}

          ${bookAcad.length ? `
            <div style="margin-top:0.75rem;">
              <h3 style="margin-bottom:0.65rem;">Referências Acadêmicas Recomendadas para ${esc(book.name)} (Obras Protegidas)</h3>
              <div class="stack">
                ${bookAcad.map((item) => `
                  <article class="card" data-book-acad="${esc(item.id)}">
                    <div class="row-between" style="margin-bottom:0.3rem;">
                      <span class="badge badge-academic">${esc(item.level)}</span>
                      <span class="badge badge-neutral">${esc(item.publisher)}</span>
                    </div>
                    <strong>${esc(item.title)}</strong> — ${esc(item.author)} <span class="field-hint">(${esc(item.series)})</span>
                    <p style="font-size:0.86rem; margin:0.45rem 0 0.65rem;">${esc(item.whyAcquire)}</p>
                    <button type="button" class="btn btn-sm save-book-acad-gap">+ Adicionar às Lacunas / Lista de Aquisição</button>
                  </article>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;

      panel.querySelectorAll('.save-book-acad-gap').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const aid = btn.closest('[data-book-acad]').dataset.bookAcad;
          const item = bookAcad.find((x) => x.id === aid);
          if (!item) return;
          await dbPut('bibliographicGaps', {
            id: `gap_${item.id}`,
            topic: `Comentário exegético acadêmico — ${book.name}`,
            freeAlternativesChecked: 'Comentários clássicos em Domínio Público',
            recommendedPaidWork: `${item.author} — ${item.title} (${item.series}, ${item.publisher})`,
            justification: item.whyAcquire
          });
          showToast(`"${item.title}" salvo no Inventário de Lacunas.`);
        });
      });
    } else {
      panel.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h3>Perguntas Socráticas de Autoexplicação — ${esc(book.name)}</h3>
            <span class="badge badge-ai">Modo Offline Determinístico</span>
          </div>
          <p class="field-hint" style="margin-bottom:1rem;">
            Use estas perguntas antes de consultar comentários secundários. Quando o módulo remoto do Tutor Socrático for ativado no futuro,
            respostas assistidas serão sempre isoladas na camada <span class="mono">analise_ia</span>.
          </p>
          <ol class="reading-text" style="padding-left:1.3rem;">
            ${socraticPrompts.map((q) => `<li style="margin-bottom:0.75rem;">${esc(q)}</li>`).join('')}
          </ol>
        </div>
      `;
    }

    container.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render();
      });
    });

    container.querySelector('#book-status-select').addEventListener('change', async (e) => {
      study.status = e.target.value;
      study = await dbPut('bookStudies', study);
      showToast('Status do livro atualizado.');
    });

    container.querySelector('#save-book-btn').addEventListener('click', async () => {
      if (study.status === 'nao_iniciado') {
        const anyFilled = Object.values(study.sections || {}).some((v) => v && v.trim());
        if (anyFilled) study.status = 'em_estudo';
      }
      study = await dbPut('bookStudies', study);
      showToast(`Estudo de ${book.name} salvo em IndexedDB.`);
      render();
    });

    container.querySelector('#export-book-md-btn').addEventListener('click', () => {
      const md = bookStudyToMarkdown(book, study, ctx.studySectionsSchema);
      downloadTextFile(`scriptorium-${book.id}.md`, md, 'text/markdown');
      showToast('Estudo exportado em Markdown.');
    });
  }

  render();
}
