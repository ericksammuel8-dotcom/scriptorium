// Módulo 2 — Planejamento Anual Flexível 2027 (sem pressa artificial)
import { dbGetAll, dbPut, dbDelete } from '../core/db.js';
import { uid, esc, formatDateBR, showToast } from '../core/utils.js';

export async function renderPlanner(container, ctx) {
  const plans = (await dbGetAll('plans')).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

  container.innerHTML = `
    <section class="page-header">
      <div>
        <div class="page-eyebrow">Módulo 2 · Ritmo Sustentável</div>
        <h1>Planejamento Anual Flexível — 2027</h1>
        <p class="page-lead">
          O objetivo não é correr pelos 66 livros em um ano. Planeje ciclos de semanas ou meses por livro,
          tradição histórica ou obra clássica, registrando sessões reais de estudo.
        </p>
      </div>
    </section>

    <div class="grid-2" style="align-items:start;">
      <section class="card">
        <div class="card-header">
          <h2>Novo Ciclo de Estudo</h2>
        </div>
        <form id="plan-form">
          <div class="field">
            <label for="plan-title">Título do ciclo ou meta</label>
            <input id="plan-title" type="text" required placeholder="Ex.: Estudo aprofundado da Epístola aos Romanos" />
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="plan-target-type">Tipo de alvo</label>
              <select id="plan-target-type">
                <option value="book">Livro Bíblico</option>
                <option value="theology">Tradição / Teologia Histórica</option>
                <option value="work">Obra Primária (Coram Deo)</option>
                <option value="theme">Tema Espiritual / Doutrinário</option>
              </select>
            </div>
            <div class="field">
              <label for="plan-book-id">Livro vinculado (opcional)</label>
              <select id="plan-book-id">
                <option value="">— Nenhum / Geral —</option>
                ${ctx.books.map((b) => `<option value="${b.id}">${esc(b.name)} (${b.chapters} cap.)</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="plan-start">Início estimado</label>
              <input id="plan-start" type="date" value="2027-01-01" />
            </div>
            <div class="field">
              <label for="plan-end">Horizonte flexível (opcional)</label>
              <input id="plan-end" type="date" />
            </div>
          </div>
          <div class="field">
            <label for="plan-pace">Ritmo e método pretendido</label>
            <input id="plan-pace" type="text" placeholder="Ex.: 1 perícope por semana + revisão SM-2 + leitura de comentário" />
          </div>
          <div class="field">
            <label for="plan-notes">Critério de conclusão e observações</label>
            <textarea id="plan-notes" placeholder="O que caracteriza um estudo maduro deste ciclo?"></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Salvar ciclo no plano</button>
        </form>
      </section>

      <section class="stack">
        <div class="row-between">
          <h2>Ciclos Registrados (${plans.length})</h2>
        </div>
        ${plans.length ? plans.map((p) => {
          const book = ctx.books.find((b) => b.id === p.bookId);
          return `
            <article class="card" data-plan-id="${esc(p.id)}">
              <div class="row-between" style="margin-bottom:0.45rem;">
                <div>
                  <h3>${esc(p.title)}</h3>
                  <div class="field-hint">
                    ${book ? `Livro: <a href="#/book/${book.id}">${esc(book.name)}</a> · ` : ''}
                    ${p.startDate ? formatDateBR(p.startDate) : 'Sem início'} → ${p.endDate ? formatDateBR(p.endDate) : 'Aberto'}
                  </div>
                </div>
                <span class="badge ${p.status === 'concluido' ? 'badge-application' : 'badge-confessional'}">
                  ${p.status === 'concluido' ? 'Concluído' : 'Ativo'}
                </span>
              </div>
              ${p.paceNote ? `<p style="font-size:0.88rem; margin-bottom:0.5rem;"><strong>Ritmo:</strong> ${esc(p.paceNote)}</p>` : ''}
              ${p.notes ? `<p style="font-size:0.88rem;">${esc(p.notes)}</p>` : ''}

              <div class="card-subtle" style="margin:0.75rem 0;">
                <div class="row-between" style="margin-bottom:0.4rem;">
                  <strong style="font-size:0.82rem;">Sessões registradas (${(p.sessions || []).length})</strong>
                </div>
                ${(p.sessions || []).slice(-3).reverse().map((s) => `
                  <div class="field-hint" style="margin-bottom:0.25rem;">
                    • ${formatDateBR(s.date)} (${s.minutes || 0} min) — ${esc(s.summary)}
                  </div>
                `).join('') || '<div class="field-hint">Nenhuma sessão registrada ainda.</div>'}
                <div class="row" style="margin-top:0.6rem;">
                  <input type="text" class="session-summary-input" placeholder="Registrar sessão (ex.: Exegese de Rm 1.1-17)" style="flex:1 1 180px;" />
                  <input type="number" class="session-min-input" value="45" min="5" max="480" style="width:82px;" title="Minutos" />
                  <button type="button" class="btn btn-sm add-session-btn">Registrar</button>
                </div>
              </div>

              <div class="row">
                <button type="button" class="btn btn-sm toggle-plan-status-btn">
                  ${p.status === 'concluido' ? 'Reabrir ciclo' : 'Marcar como concluído'}
                </button>
                <button type="button" class="btn btn-sm btn-danger delete-plan-btn">Excluir</button>
              </div>
            </article>
          `;
        }).join('') : `
          <div class="empty-state">
            <h3>Nenhum ciclo cadastrado</h3>
            <p>Comece criando seu primeiro ciclo de 2027 ao lado.</p>
          </div>
        `}
      </section>
    </div>
  `;

  container.querySelector('#plan-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = container.querySelector('#plan-title').value.trim();
    if (!title) return;
    await dbPut('plans', {
      id: uid('plan'),
      title,
      targetType: container.querySelector('#plan-target-type').value,
      bookId: container.querySelector('#plan-book-id').value,
      startDate: container.querySelector('#plan-start').value,
      endDate: container.querySelector('#plan-end').value,
      paceNote: container.querySelector('#plan-pace').value.trim(),
      notes: container.querySelector('#plan-notes').value.trim(),
      status: 'ativo',
      sessions: []
    });
    showToast('Ciclo adicionado ao planejamento.');
    renderPlanner(container, ctx);
  });

  container.querySelectorAll('[data-plan-id]').forEach((cardEl) => {
    const id = cardEl.dataset.planId;
    const plan = plans.find((p) => p.id === id);

    cardEl.querySelector('.add-session-btn').addEventListener('click', async () => {
      const summary = cardEl.querySelector('.session-summary-input').value.trim();
      const minutes = Number(cardEl.querySelector('.session-min-input').value) || 30;
      if (!summary) return;
      plan.sessions = [...(plan.sessions || []), { date: new Date().toISOString(), minutes, summary }];
      await dbPut('plans', plan);
      showToast('Sessão de estudo registrada.');
      renderPlanner(container, ctx);
    });

    cardEl.querySelector('.toggle-plan-status-btn').addEventListener('click', async () => {
      plan.status = plan.status === 'concluido' ? 'ativo' : 'concluido';
      await dbPut('plans', plan);
      renderPlanner(container, ctx);
    });

    cardEl.querySelector('.delete-plan-btn').addEventListener('click', async () => {
      if (!confirm('Remover este ciclo do planejamento?')) return;
      await dbDelete('plans', id);
      showToast('Ciclo removido.');
      renderPlanner(container, ctx);
    });
  });
}
