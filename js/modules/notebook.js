// Módulo 5 — Caderno Exegético com Separação Epistemológica Rigorosa
import { dbGetAll, dbPut, dbDelete } from '../core/db.js';
import { uid, esc, formatDateBR, EPISTEMIC_LAYERS, downloadTextFile, showToast } from '../core/utils.js';

export async function renderNotebook(container, ctx) {
  let notes = (await dbGetAll('notes')).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  let editingId = null;

  container.innerHTML = `
    <section class="page-header">
      <div>
        <div class="page-eyebrow">Módulo 5 · Separação Epistemológica</div>
        <h1>Caderno Exegético</h1>
        <p class="page-lead">
          Registre observações textuais, interpretações, formulações confessionais, posições acadêmicas e aplicações pessoais —
          sempre distinguindo a natureza de cada camada.
        </p>
      </div>
      <button type="button" id="export-notes-md" class="btn">Exportar Caderno (.md)</button>
    </section>

    <div class="grid-2" style="align-items:start;">
      <section class="card">
        <div class="card-header">
          <h2 id="note-form-heading">Nova Anotação Exegética</h2>
        </div>
        <form id="note-form">
          <div class="field">
            <label for="note-title">Título</label>
            <input id="note-title" type="text" required placeholder="Ex.: Estrutura da justificação em Romanos 3.21–26" />
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="note-layer">Camada Epistemológica</label>
              <select id="note-layer">
                ${Object.entries(EPISTEMIC_LAYERS).map(([k, v]) =>
                  `<option value="${k}">${esc(v.label)}</option>`
                ).join('')}
              </select>
            </div>
            <div class="field">
              <label for="note-book">Livro bíblico (opcional)</label>
              <select id="note-book">
                <option value="">— Transversal / Geral —</option>
                ${ctx.books.map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="note-ref">Referência bíblica ou obra</label>
              <input id="note-ref" type="text" placeholder="Ex.: Rm 3.21–26" />
            </div>
            <div class="field">
              <label for="note-tags">Tags (separadas por vírgula)</label>
              <input id="note-tags" type="text" placeholder="ex.: justificação, propiciação, aliança" />
            </div>
          </div>
          <div class="field">
            <label for="note-source">Fonte, tradução ou edição consultada</label>
            <input id="note-source" type="text" placeholder="Ex.: Calvino, Comentário sobre Romanos; ou SBLGNT" />
          </div>
          <div class="field">
            <label for="note-content">Conteúdo</label>
            <textarea id="note-content" rows="7" required placeholder="Desenvolva sua análise com precisão e clareza…"></textarea>
          </div>
          <div class="row">
            <button type="submit" class="btn btn-primary">Salvar anotação</button>
            <button type="button" id="note-cancel-edit" class="btn btn-ghost" style="display:none;">Cancelar edição</button>
          </div>
        </form>
      </section>

      <section class="stack">
        <div class="toolbar">
          <input id="notes-search" type="search" placeholder="Buscar no caderno…" />
          <select id="notes-layer-filter">
            <option value="ALL">Todas as camadas</option>
            ${Object.entries(EPISTEMIC_LAYERS).map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join('')}
          </select>
        </div>
        <div id="notes-list" class="stack"></div>
      </section>
    </div>
  `;

  const listEl = container.querySelector('#notes-list');
  const searchEl = container.querySelector('#notes-search');
  const layerFilterEl = container.querySelector('#notes-layer-filter');
  const form = container.querySelector('#note-form');
  const cancelBtn = container.querySelector('#note-cancel-edit');
  const headingEl = container.querySelector('#note-form-heading');

  function paintList() {
    const q = searchEl.value.trim().toLowerCase();
    const lf = layerFilterEl.value;
    const filtered = notes.filter((n) => {
      if (lf !== 'ALL' && n.epistemicLayer !== lf) return false;
      if (q) {
        const hay = `${n.title} ${n.reference} ${n.content} ${(n.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <h3>Nenhuma anotação encontrada</h3>
          <p>Use o formulário ao lado para iniciar seu caderno exegético.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered.map((n) => {
      const layer = EPISTEMIC_LAYERS[n.epistemicLayer] || EPISTEMIC_LAYERS.interpretacao;
      return `
        <article class="card" data-note-id="${esc(n.id)}">
          <div class="row-between" style="margin-bottom:0.4rem;">
            <span class="badge ${layer.badgeClass}">${esc(layer.label)}</span>
            <span class="field-hint">${esc(n.reference || '')} · ${formatDateBR(n.updatedAt)}</span>
          </div>
          <h3>${esc(n.title)}</h3>
          ${n.sourceCitation ? `<div class="field-hint" style="margin-bottom:0.5rem;">Fonte: ${esc(n.sourceCitation)}</div>` : ''}
          <p class="reading-text" style="font-size:0.95rem; white-space:pre-wrap;">${esc(n.content)}</p>
          ${(n.tags || []).length ? `
            <div class="row" style="margin-bottom:0.75rem;">
              ${n.tags.map((t) => `<span class="badge badge-neutral">#${esc(t)}</span>`).join('')}
            </div>
          ` : ''}
          <div class="row">
            <button type="button" class="btn btn-sm edit-note-btn">Editar</button>
            <button type="button" class="btn btn-sm btn-danger del-note-btn">Excluir</button>
          </div>
        </article>
      `;
    }).join('');

    listEl.querySelectorAll('.edit-note-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.closest('[data-note-id]').dataset.noteId;
        const n = notes.find((x) => x.id === id);
        if (!n) return;
        editingId = n.id;
        headingEl.textContent = 'Editar Anotação';
        cancelBtn.style.display = 'inline-flex';
        form.querySelector('#note-title').value = n.title || '';
        form.querySelector('#note-layer').value = n.epistemicLayer || 'interpretacao';
        form.querySelector('#note-book').value = n.bookId || '';
        form.querySelector('#note-ref').value = n.reference || '';
        form.querySelector('#note-tags').value = (n.tags || []).join(', ');
        form.querySelector('#note-source').value = n.sourceCitation || '';
        form.querySelector('#note-content').value = n.content || '';
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    listEl.querySelectorAll('.del-note-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.closest('[data-note-id]').dataset.noteId;
        if (!confirm('Excluir esta anotação do caderno?')) return;
        await dbDelete('notes', id);
        notes = notes.filter((n) => n.id !== id);
        showToast('Anotação excluída.');
        paintList();
      });
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const record = {
      id: editingId || uid('note'),
      title: form.querySelector('#note-title').value.trim(),
      epistemicLayer: form.querySelector('#note-layer').value,
      bookId: form.querySelector('#note-book').value,
      reference: form.querySelector('#note-ref').value.trim(),
      tags: form.querySelector('#note-tags').value.split(',').map((t) => t.trim()).filter(Boolean),
      sourceCitation: form.querySelector('#note-source').value.trim(),
      content: form.querySelector('#note-content').value.trim()
    };
    const saved = await dbPut('notes', record);
    notes = [saved, ...notes.filter((n) => n.id !== saved.id)];
    editingId = null;
    headingEl.textContent = 'Nova Anotação Exegética';
    cancelBtn.style.display = 'none';
    form.reset();
    showToast('Anotação salva no caderno.');
    paintList();
  });

  cancelBtn.addEventListener('click', () => {
    editingId = null;
    headingEl.textContent = 'Nova Anotação Exegética';
    cancelBtn.style.display = 'none';
    form.reset();
  });

  container.querySelector('#export-notes-md').addEventListener('click', () => {
    const md = notes.map((n) => {
      const layer = EPISTEMIC_LAYERS[n.epistemicLayer]?.label || n.epistemicLayer;
      return `## ${n.title}\n- **Camada**: ${layer}\n- **Referência**: ${n.reference || '—'}\n- **Fonte**: ${n.sourceCitation || '—'}\n\n${n.content}\n`;
    }).join('\n---\n\n');
    downloadTextFile(`scriptorium-caderno-${new Date().toISOString().slice(0, 10)}.md`, `# Caderno Exegético\n\n${md}`, 'text/markdown');
    showToast('Caderno exportado em Markdown.');
  });

  [searchEl, layerFilterEl].forEach((el) => el.addEventListener('input', paintList));
  paintList();
}
