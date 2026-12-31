// Leitor Bíblico Offline em Domínio Público (Bíblia Livre — BLIVRE)
// Leitura lado a lado com Comentários Clássicos e Caderno Exegético
import { dbPut, dbGetAll } from '../core/db.js';
import { escapeHtml, uid } from '../core/utils.js';

const bookCache = new Map();

async function fetchBibleBook(bookId) {
  if (bookCache.has(bookId)) return bookCache.get(bookId);
  const res = await fetch(`./data/bible/blivre/${bookId}.json`);
  if (!res.ok) throw new Error(`Livro "${bookId}" não encontrado no acervo offline.`);
  const data = await res.json();
  bookCache.set(bookId, data);
  return data;
}

export async function renderBibleReader(container, ctx, paramBookId, paramChapter) {
  let bookId = ctx.books.some((b) => b.id === paramBookId) ? paramBookId : 'rom';
  let chapterNum = Math.max(1, parseInt(paramChapter || '1', 10) || 1);
  let sideTab = 'commentaries';
  let selectedRef = '';
  let showOriginalComment = false;
  let toastMsg = '';

  async function render() {
    const bookMeta = ctx.books.find((b) => b.id === bookId) || ctx.books[0];
    let bookData;
    try {
      bookData = await fetchBibleBook(bookId);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><h3>Erro ao carregar texto bíblico</h3><p>${escapeHtml(err.message)}</p></div>`;
      return;
    }

    const totalChapters = bookData.chapters.length;
    if (chapterNum > totalChapters) chapterNum = totalChapters;
    const chapter = bookData.chapters.find((c) => c.number === chapterNum) || bookData.chapters[0];

    const bookComments = (ctx.biblicalCommentaries || []).filter((c) => c.bookId === bookId);
    const allNotes = await dbGetAll('notes');
    const bookNotes = allNotes
      .filter((n) => n.bookId === bookId)
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

    container.innerHTML = `
      <header class="page-header">
        <div>
          <span class="eyebrow">Bíblia Offline · Bíblia Livre (BLIVRE — Domínio Público)</span>
          <h1 class="page-title">${escapeHtml(bookMeta.name)} ${chapter.number}</h1>
          <p class="page-subtitle">Texto bíblico integral offline lado a lado com comentários clássicos em Domínio Público e seu Caderno Exegético.</p>
        </div>
        <div class="header-actions">
          <a href="#/book/${bookId}" class="btn">Abrir Estudo (20 Seções)</a>
        </div>
      </header>

      <div class="card" style="margin-bottom:1.25rem;">
        <div style="display:flex; gap:0.75rem; flex-wrap:wrap; align-items:flex-end;">
          <div class="field" style="flex:1; min-width:190px; margin:0;">
            <label for="reader-book">Livro (66 livros)</label>
            <select id="reader-book">
              ${ctx.books.map((b) => `<option value="${b.id}" ${b.id === bookId ? 'selected' : ''}>${escapeHtml(b.name)} (${b.testament})</option>`).join('')}
            </select>
          </div>
          <div class="field" style="width:140px; margin:0;">
            <label for="reader-chapter">Capítulo (${totalChapters})</label>
            <select id="reader-chapter">
              ${bookData.chapters.map((c) => `<option value="${c.number}" ${c.number === chapter.number ? 'selected' : ''}>Capítulo ${c.number}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex; gap:0.4rem;">
            <button id="btn-prev-ch" type="button" class="btn" ${chapter.number <= 1 ? 'disabled' : ''}>← Anterior</button>
            <button id="btn-next-ch" type="button" class="btn" ${chapter.number >= totalChapters ? 'disabled' : ''}>Próximo →</button>
          </div>
        </div>
      </div>

      ${toastMsg ? `<div class="card" style="border-left:3px solid var(--accent-primary); margin-bottom:1rem; padding:0.7rem 1rem;">${escapeHtml(toastMsg)}</div>` : ''}

      <div class="grid-2" style="grid-template-columns: minmax(0, 1.35fr) minmax(300px, 1fr); align-items:start;">
        <article class="card">
          <div class="card-header" style="margin-bottom:0.75rem;">
            <h2 class="card-title">${escapeHtml(bookMeta.name)} ${chapter.number}</h2>
            <span class="badge">Clique em um versículo para anotar</span>
          </div>
          <div class="reading-text" style="line-height:1.85; font-size:1.06rem;">
            ${chapter.verses.map((v) => {
              const refStr = `${bookMeta.name} ${chapter.number}.${v.number}`;
              const isSelected = selectedRef === refStr;
              return `
                <p data-verse-ref="${escapeHtml(refStr)}" style="margin:0 0 0.55rem; padding:0.25rem 0.45rem; border-radius:4px; cursor:pointer; background:${isSelected ? 'var(--accent-soft)' : 'transparent'};">
                  <sup style="font-family:var(--font-ui); font-weight:600; color:var(--accent-primary); margin-right:0.35rem;">${v.number}</sup>${escapeHtml(v.text)}
                </p>
              `;
            }).join('')}
          </div>
          <p style="font-size:0.8rem; color:var(--text-muted); margin-top:1.25rem; border-top:1px solid var(--border-subtle); padding-top:0.75rem;">
            Fonte textual: Bíblia Livre (BLIVRE) — Domínio Público. Uso 100% offline armazenado no Scriptorium.
          </p>
        </article>

        <aside class="card" style="position:sticky; top:5rem;">
          <div class="tabs" style="margin-bottom:0.9rem;">
            <button type="button" class="tab-btn ${sideTab === 'commentaries' ? 'active' : ''}" data-side="commentaries">
              Comentários (${bookComments.length})
            </button>
            <button type="button" class="tab-btn ${sideTab === 'notes' ? 'active' : ''}" data-side="notes">
              Caderno (${bookNotes.length})
            </button>
          </div>

          ${sideTab === 'commentaries' ? `
            ${bookComments.length === 0 ? `
              <div class="empty-state" style="padding:1.25rem;">
                <h3>Sem comentário clássico neste livro ainda</h3>
                <p>Você pode anotar sua própria exegese na aba <strong>Caderno</strong> ou consultar o Guia Acadêmico na Biblioteca Teológica.</p>
                <a href="#/theology" class="btn btn-sm" style="margin-top:0.5rem;">Ir para Comentários &amp; Guia</a>
              </div>
            ` : `
              <div style="display:flex; justify-content:flex-end; margin-bottom:0.75rem;">
                <button id="btn-toggle-lang" type="button" class="btn btn-sm">
                  ${showOriginalComment ? 'Ver Tradução em Português' : 'Ver Original em Inglês (CCEL)'}
                </button>
              </div>
              <div class="stack" style="gap:0.9rem; max-height:68vh; overflow-y:auto; padding-right:0.25rem;">
                ${bookComments.map((c) => `
                  <div style="border:1px solid var(--border-subtle); border-radius:6px; padding:0.85rem; background:var(--bg-subtle);">
                    <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-bottom:0.35rem;">
                      <span class="badge accent">${escapeHtml(c.reference)}</span>
                      <span class="badge">${escapeHtml(c.author)}</span>
                    </div>
                    <h3 style="font-size:0.98rem; margin:0 0 0.45rem;">${escapeHtml(c.title)}</h3>
                    <div class="reading-text" style="font-size:0.92rem; white-space:pre-line;">
                      ${escapeHtml(showOriginalComment ? c.originalText : c.translationText)}
                    </div>
                    <div style="margin-top:0.6rem; font-size:0.78rem; color:var(--text-muted);">
                      ${escapeHtml(c.edition)} · <a href="${escapeHtml(c.sourceUrl)}" target="_blank" rel="noopener">Fonte CCEL</a>
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          ` : `
            <form id="reader-note-form" class="stack" style="gap:0.65rem; margin-bottom:1rem;">
              <div class="field" style="margin:0;">
                <label for="rn-ref">Referência</label>
                <input id="rn-ref" type="text" required value="${escapeHtml(selectedRef || `${bookMeta.name} ${chapter.number}`)}" />
              </div>
              <div class="field" style="margin:0;">
                <label for="rn-layer">Camada Epistemológica</label>
                <select id="rn-layer">
                  <option value="interpretacao">Interpretação Exegética</option>
                  <option value="texto_biblico">Observação do Texto Bíblico</option>
                  <option value="tradicao_confessional">Tradição Confessional</option>
                  <option value="opiniao_academica">Opinião Acadêmica</option>
                  <option value="aplicacao_pessoal">Aplicação Pessoal</option>
                </select>
              </div>
              <div class="field" style="margin:0;">
                <label for="rn-body">Anotação</label>
                <textarea id="rn-body" rows="4" required placeholder="Registre observações gramaticais, estrutura do argumento, referências cruzadas..."></textarea>
              </div>
              <button type="submit" class="btn btn-primary btn-sm">Salvar no Caderno Exegético</button>
            </form>

            ${bookNotes.length ? `
              <div class="stack" style="gap:0.6rem; max-height:38vh; overflow-y:auto;">
                ${bookNotes.slice(0, 8).map((n) => `
                  <div style="border-top:1px solid var(--border-subtle); padding-top:0.55rem;">
                    <div style="display:flex; justify-content:space-between; font-size:0.82rem; color:var(--text-muted);">
                      <strong>${escapeHtml(n.reference || n.title)}</strong>
                      <span>${escapeHtml(n.epistemicLayer || '')}</span>
                    </div>
                    <p style="font-size:0.88rem; margin:0.25rem 0 0; white-space:pre-line;">${escapeHtml(n.content || '')}</p>
                  </div>
                `).join('')}
              </div>
            ` : `<p style="font-size:0.86rem; color:var(--text-muted);">Nenhuma nota registrada neste livro ainda.</p>`}
          `}
        </aside>
      </div>
    `;

    container.querySelector('#reader-book').addEventListener('change', (e) => {
      bookId = e.target.value;
      chapterNum = 1;
      selectedRef = '';
      toastMsg = '';
      window.location.hash = `#/reader/${bookId}/1`;
    });

    container.querySelector('#reader-chapter').addEventListener('change', (e) => {
      chapterNum = parseInt(e.target.value, 10) || 1;
      selectedRef = '';
      toastMsg = '';
      window.location.hash = `#/reader/${bookId}/${chapterNum}`;
    });

    const prevBtn = container.querySelector('#btn-prev-ch');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (chapterNum > 1) window.location.hash = `#/reader/${bookId}/${chapterNum - 1}`;
      });
    }
    const nextBtn = container.querySelector('#btn-next-ch');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (chapterNum < totalChapters) window.location.hash = `#/reader/${bookId}/${chapterNum + 1}`;
      });
    }

    container.querySelectorAll('[data-verse-ref]').forEach((p) => {
      p.addEventListener('click', () => {
        selectedRef = p.dataset.verseRef;
        sideTab = 'notes';
        toastMsg = '';
        render();
      });
    });

    container.querySelectorAll('[data-side]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sideTab = btn.dataset.side;
        render();
      });
    });

    const langBtn = container.querySelector('#btn-toggle-lang');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        showOriginalComment = !showOriginalComment;
        render();
      });
    }

    const noteForm = container.querySelector('#reader-note-form');
    if (noteForm) {
      noteForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const ref = noteForm.querySelector('#rn-ref').value.trim();
        const layer = noteForm.querySelector('#rn-layer').value;
        const body = noteForm.querySelector('#rn-body').value.trim();
        if (!body) return;
        await dbPut('notes', {
          id: uid('note'),
          title: `Leitura — ${ref}`,
          bookId,
          reference: ref,
          epistemicLayer: layer,
          tags: ['leitor-biblico'],
          content: body
        });
        toastMsg = `Nota salva no Caderno Exegético para ${ref}.`;
        render();
      });
    }
  }

  await render();
}
