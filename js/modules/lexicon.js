// Módulo 9 — Dicionário e Léxico Bíblico (Hebraico & Grego + Termos Pessoais)
import { getMeta, setMeta } from '../core/db.js';
import { escapeHtml, uid } from '../core/utils.js';

export async function renderLexicon(container, ctx) {
  const baseEntries = ctx.lexicon?.entries || [];
  let customEntries = await getMeta('customLexiconEntries', []);

  let langFilter = 'all';
  let query = '';
  let showAddForm = false;

  function getAll() {
    return [...customEntries, ...baseEntries];
  }

  function render() {
    const all = getAll();
    const filtered = all.filter((e) => {
      if (langFilter !== 'all' && e.language !== langFilter) return false;
      if (query) {
        const hay = `${e.strong || ''} ${e.lemma} ${e.transliteration} ${e.gloss} ${e.semanticRange} ${(e.keyPassages || []).join(' ')}`.toLowerCase();
        if (!hay.includes(query.toLowerCase())) return false;
      }
      return true;
    });

    container.innerHTML = `
      <header class="page-header">
        <div>
          <span class="eyebrow">Módulo 9 · Línguas Originais (AT &amp; NT)</span>
          <h1 class="page-title">Dicionário e Léxico Bíblico</h1>
          <p class="page-subtitle">Termos fundamentais em Hebraico e Grego Koiné com numeração Strong, campo semântico, passagens-chave e espaço para seus próprios verbetes exegéticos.</p>
        </div>
        <div class="header-actions">
          <button id="btn-toggle-lex-form" class="btn btn-primary" type="button">${showAddForm ? 'Fechar formulário' : '+ Novo Verbete Pessoal'}</button>
        </div>
      </header>

      ${showAddForm ? `
        <form id="lex-add-form" class="card" style="margin-bottom:1.25rem;">
          <h2 class="card-title" style="margin-bottom:0.75rem;">Adicionar Verbete ao Léxico Pessoal</h2>
          <div class="grid-3">
            <div class="field">
              <label for="lex-lang">Idioma</label>
              <select id="lex-lang">
                <option value="hebraico">Hebraico (AT)</option>
                <option value="grego">Grego Koiné (NT)</option>
              </select>
            </div>
            <div class="field">
              <label for="lex-strong">Código Strong (opcional)</label>
              <input id="lex-strong" type="text" placeholder="Ex.: H2617 ou G5485" />
            </div>
            <div class="field">
              <label for="lex-lemma">Lema original</label>
              <input id="lex-lemma" type="text" required placeholder="Ex.: חֶסֶד ou χάρις" />
            </div>
          </div>
          <div class="grid-2" style="margin-top:0.75rem;">
            <div class="field">
              <label for="lex-translit">Transliteração</label>
              <input id="lex-translit" type="text" required placeholder="Ex.: ḥesed" />
            </div>
            <div class="field">
              <label for="lex-gloss">Glosa / Tradução principal</label>
              <input id="lex-gloss" type="text" required placeholder="Ex.: amor leal, fidelidade pactual" />
            </div>
          </div>
          <div class="field" style="margin-top:0.75rem;">
            <label for="lex-semantic">Campo semântico e uso bíblico</label>
            <textarea id="lex-semantic" rows="2" required placeholder="Descreva o uso lexical verificado..."></textarea>
          </div>
          <div class="grid-2" style="margin-top:0.75rem;">
            <div class="field">
              <label for="lex-passages">Passagens-chave (separadas por vírgula)</label>
              <input id="lex-passages" type="text" placeholder="Ex.: Êx 34.6, Sl 23.6, Rm 3.24" />
            </div>
            <div class="field">
              <label for="lex-note">Nota teológica / exegética (separada do léxico)</label>
              <input id="lex-note" type="text" placeholder="Observação interpretativa ou fonte consultada" />
            </div>
          </div>
          <div style="margin-top:0.85rem; display:flex; gap:0.5rem;">
            <button type="submit" class="btn btn-primary">Salvar Verbete</button>
            <button type="button" id="btn-cancel-lex" class="btn">Cancelar</button>
          </div>
        </form>
      ` : ''}

      <div class="card">
        <div class="grid-2">
          <div class="field">
            <label for="lex-search">Buscar por Strong, transliteração, lema ou significado</label>
            <input id="lex-search" type="search" placeholder="Ex.: G2435, hesed, justiça, graça, Rm 3.25..." value="${escapeHtml(query)}" />
          </div>
          <div class="field">
            <label for="lex-filter-lang">Filtrar por idioma</label>
            <select id="lex-filter-lang">
              <option value="all" ${langFilter === 'all' ? 'selected' : ''}>Todos (${all.length})</option>
              <option value="hebraico" ${langFilter === 'hebraico' ? 'selected' : ''}>Hebraico — AT (${all.filter((x) => x.language === 'hebraico').length})</option>
              <option value="grego" ${langFilter === 'grego' ? 'selected' : ''}>Grego Koiné — NT (${all.filter((x) => x.language === 'grego').length})</option>
            </select>
          </div>
        </div>
      </div>

      <div class="grid-2" style="margin-top:1.25rem;">
        ${filtered.length === 0 ? `<div class="empty-state" style="grid-column:1/-1;"><h3>Nenhum verbete encontrado</h3><p>Tente outro termo ou cadastre um novo verbete pessoal.</p></div>` : ''}
        ${filtered.map((item) => `
          <article class="card">
            <div class="card-header">
              <div>
                <div style="display:flex; gap:0.4rem; align-items:center; flex-wrap:wrap; margin-bottom:0.35rem;">
                  <span class="badge accent">${item.language === 'hebraico' ? 'Hebraico' : 'Grego'}</span>
                  ${item.strong ? `<span class="badge">${escapeHtml(item.strong)}</span>` : ''}
                  ${item.isCustom ? `<span class="badge">Pessoal</span>` : ''}
                </div>
                <h2 class="card-title" style="font-size:1.35rem;">
                  <span style="font-family:var(--font-serif); margin-right:0.45rem;">${escapeHtml(item.lemma)}</span>
                  <span style="font-style:italic; color:var(--text-muted); font-size:1rem;">(${escapeHtml(item.transliteration)})</span>
                </h2>
                <p style="font-weight:600; color:var(--accent-primary); margin:0.2rem 0 0;">${escapeHtml(item.gloss)}</p>
              </div>
              ${item.isCustom ? `<button type="button" class="btn btn-sm" data-del-lex="${item.id}" title="Remover verbete">Excluir</button>` : ''}
            </div>

            <p class="reading-text" style="margin:0.6rem 0;">${escapeHtml(item.semanticRange)}</p>

            ${item.theologicalNote ? `
              <div style="background:var(--bg-subtle); border-left:2px solid var(--accent-secondary); padding:0.6rem 0.75rem; border-radius:4px; margin:0.6rem 0; font-size:0.9rem;">
                <strong>Nota Teológica:</strong> ${escapeHtml(item.theologicalNote)}
              </div>
            ` : ''}

            ${(item.keyPassages || []).length ? `
              <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:0.6rem;">
                ${item.keyPassages.map((p) => `<span class="badge">${escapeHtml(p)}</span>`).join('')}
              </div>
            ` : ''}
          </article>
        `).join('')}
      </div>
    `;

    container.querySelector('#btn-toggle-lex-form').addEventListener('click', () => {
      showAddForm = !showAddForm;
      render();
    });

    const cancelBtn = container.querySelector('#btn-cancel-lex');
    if (cancelBtn) cancelBtn.addEventListener('click', () => { showAddForm = false; render(); });

    const form = container.querySelector('#lex-add-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const entry = {
          id: uid('lex'),
          isCustom: true,
          language: form.querySelector('#lex-lang').value,
          strong: form.querySelector('#lex-strong').value.trim(),
          lemma: form.querySelector('#lex-lemma').value.trim(),
          transliteration: form.querySelector('#lex-translit').value.trim(),
          gloss: form.querySelector('#lex-gloss').value.trim(),
          semanticRange: form.querySelector('#lex-semantic').value.trim(),
          keyPassages: form.querySelector('#lex-passages').value.split(',').map((s) => s.trim()).filter(Boolean),
          theologicalNote: form.querySelector('#lex-note').value.trim()
        };
        customEntries = [entry, ...customEntries];
        await setMeta('customLexiconEntries', customEntries);
        showAddForm = false;
        render();
      });
    }

    container.querySelectorAll('[data-del-lex]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        customEntries = customEntries.filter((x) => x.id !== btn.dataset.delLex);
        await setMeta('customLexiconEntries', customEntries);
        render();
      });
    });

    container.querySelector('#lex-search').addEventListener('input', (e) => {
      query = e.target.value;
      render();
      const inp = container.querySelector('#lex-search');
      if (inp) { inp.focus(); inp.setSelectionRange(query.length, query.length); }
    });
    container.querySelector('#lex-filter-lang').addEventListener('change', (e) => {
      langFilter = e.target.value;
      render();
    });
  }

  render();
}
