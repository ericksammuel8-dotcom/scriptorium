// Estudo a Dois — Érick & Thaís (Leitura Conjunta, Conversa Profunda e Mural de Orações do Lar)
import { dbGetAll, dbPut, dbDelete } from '../core/db.js';
import { uid, esc, showToast, downloadTextFile, formatDateBR } from '../core/utils.js';

export async function renderCoupleStudy(container, ctx) {
  const plan = ctx.coupleStudy || { encounters: [] };
  const encounters = plan.encounters || [];
  let activeTab = 'encounters'; // 'encounters' | 'prayers' | 'memories'
  let selectedId = encounters[0]?.id || null;

  async function render() {
    const [savedEntries, prayers] = await Promise.all([
      dbGetAll('coupleEntries'),
      dbGetAll('couplePrayers')
    ]);
    const entryMap = new Map(savedEntries.map((e) => [e.id, e]));
    const customEncounters = savedEntries.filter((e) => e.isCustom);
    const allEncounters = [...encounters, ...customEncounters];

    if (!selectedId && allEncounters.length) selectedId = allEncounters[0].id;
    const current = allEncounters.find((e) => e.id === selectedId) || allEncounters[0];
    const currentSaved = current ? (entryMap.get(current.id) || {}) : {};

    const doneCount = allEncounters.filter((e) => entryMap.get(e.id)?.completed).length;
    const activePrayers = prayers.filter((p) => p.status !== 'respondida').length;
    const answeredPrayers = prayers.filter((p) => p.status === 'respondida').length;

    container.innerHTML = `
      <section class="page-header">
        <div>
          <div class="page-eyebrow">Devoção no Lar · Coram Deo</div>
          <h1>Érick &amp; Thaís — Estudo a Dois</h1>
          <p class="page-lead">
            Nosso espaço reservado para ler a Escritura juntos, registrar reflexões individuais, conversar com graça e
            acompanhar as orações respondidas no nosso lar.
          </p>
        </div>
        <div class="row">
          <button type="button" class="btn btn-secondary btn-sm" id="cs-new-custom">+ Novo Encontro Livre</button>
          <button type="button" class="btn btn-primary btn-sm" id="cs-export-all">Exportar Diário do Casal (MD)</button>
        </div>
      </section>

      <div class="grid-4" style="display:grid; grid-template-columns:repeat(auto-fit,minmax(190px,1fr)); gap:0.85rem;">
        <div class="kpi-card">
          <span class="kpi-label">Encontros Concluídos</span>
          <span class="kpi-value">${doneCount} / ${allEncounters.length}</span>
          <span class="kpi-sub">Roteiro anual 2027</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Orações em Curso</span>
          <span class="kpi-value">${activePrayers}</span>
          <span class="kpi-sub">Intercessão do casal</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Orações Respondidas</span>
          <span class="kpi-value">${answeredPrayers}</span>
          <span class="kpi-sub">Memórias de fidelidade</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Reflexões Salvas</span>
          <span class="kpi-value">${savedEntries.filter((e) => e.erickNotes || e.thaisNotes).length}</span>
          <span class="kpi-sub">Offline no IndexedDB</span>
        </div>
      </div>

      <div class="tabs-bar" style="margin-top:1.25rem;">
        <button type="button" class="tab-btn ${activeTab === 'encounters' ? 'active' : ''}" data-tab="encounters">Encontros Bíblicos (${allEncounters.length})</button>
        <button type="button" class="tab-btn ${activeTab === 'prayers' ? 'active' : ''}" data-tab="prayers">Mural de Orações do Lar (${prayers.length})</button>
        <button type="button" class="tab-btn ${activeTab === 'memories' ? 'active' : ''}" data-tab="memories">Memórias &amp; Gratidões</button>
      </div>

      <div id="cs-body" style="margin-top:1rem;"></div>
    `;

    const body = container.querySelector('#cs-body');

    if (activeTab === 'encounters' && current) {
      body.innerHTML = `
        <div style="display:grid; grid-template-columns: minmax(240px, 310px) 1fr; gap:1rem; align-items:start;">
          <aside class="card" style="padding:0.75rem; max-height:72vh; overflow-y:auto;">
            <div class="text-xs text-muted" style="padding:0.25rem 0.5rem 0.5rem; font-weight:600; text-transform:uppercase; letter-spacing:0.06em;">
              Roteiro 2027
            </div>
            <div class="stack" style="gap:0.35rem;">
              ${allEncounters.map((enc) => {
                const sv = entryMap.get(enc.id);
                const isSel = enc.id === current.id;
                return `
                  <button type="button" data-select-enc="${esc(enc.id)}" style="
                    text-align:left; width:100%; padding:0.65rem 0.75rem; border-radius:var(--radius-sm);
                    border:1px solid ${isSel ? 'var(--accent-burgundy)' : 'var(--border)'};
                    background:${isSel ? 'var(--bg-elevated)' : 'transparent'};
                    cursor:pointer; color:var(--text-primary);
                  ">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.35rem;">
                      <span class="text-xs text-muted">${esc(enc.month || 'Encontro Livre')}</span>
                      ${sv?.completed ? '<span class="badge badge-green">Feito</span>' : ''}
                    </div>
                    <div style="font-weight:600; font-size:0.88rem; margin-top:0.2rem;">${esc(enc.title)}</div>
                    <div class="text-xs text-muted" style="margin-top:0.15rem;">${esc(enc.reference || '')}</div>
                  </button>
                `;
              }).join('')}
            </div>
          </aside>

          <article class="card stack">
            <div class="card-header">
              <div>
                <div class="page-eyebrow">${esc(current.month || 'Encontro Livre')} · ${esc(current.theme || 'Estudo a Dois')}</div>
                <h2 style="margin:0.2rem 0 0;">${esc(current.title)}</h2>
                <div class="text-sm text-muted" style="margin-top:0.25rem;">Passagem: <strong>${esc(current.reference || '—')}</strong></div>
              </div>
              <div class="row" style="gap:0.4rem; flex-wrap:wrap;">
                ${current.bookId ? `<a href="#/reader/${esc(current.bookId)}/${current.chapter || 1}" class="btn btn-primary btn-sm">Ler na Bíblia Offline</a>` : ''}
                <button type="button" class="btn btn-secondary btn-sm" id="cs-export-one">Exportar (MD)</button>
              </div>
            </div>

            ${current.context ? `
              <div class="callout callout-note">
                <strong>Contexto do Encontro:</strong> ${esc(current.context)}
              </div>
            ` : ''}

            ${(current.questions || []).length ? `
              <div>
                <h3 class="card-title" style="margin-bottom:0.5rem;">Perguntas para Nossa Conversa</h3>
                <ol style="margin:0; padding-left:1.25rem; display:flex; flex-direction:column; gap:0.45rem;">
                  ${current.questions.map((q) => `<li>${esc(q)}</li>`).join('')}
                </ol>
              </div>
            ` : ''}

            ${current.prayerPrompt ? `
              <div class="callout" style="border-left:3px solid var(--accent-gold);">
                <strong>Direção de Oração:</strong> ${esc(current.prayerPrompt)}
              </div>
            ` : ''}

            <form id="cs-entry-form" class="stack">
              <div class="grid-2">
                <label class="field">
                  <span>Reflexões de Érick</span>
                  <textarea name="erickNotes" rows="5" placeholder="O que Deus falou ao meu coração nesta passagem...">${esc(currentSaved.erickNotes || '')}</textarea>
                </label>
                <label class="field">
                  <span>Reflexões de Thaís</span>
                  <textarea name="thaisNotes" rows="5" placeholder="O que Deus falou ao coração da Thaís...">${esc(currentSaved.thaisNotes || '')}</textarea>
                </label>
              </div>

              <label class="field">
                <span>Decisão Prática &amp; Gratidão do Encontro</span>
                <textarea name="coupleDecision" rows="3" placeholder="Um passo concreto para o nosso lar nesta semana e motivos de gratidão...">${esc(currentSaved.coupleDecision || '')}</textarea>
              </label>

              <div class="row" style="justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem;">
                <label style="display:flex; align-items:center; gap:0.5rem; cursor:pointer; font-weight:500;">
                  <input type="checkbox" name="completed" ${currentSaved.completed ? 'checked' : ''} />
                  Marcar este encontro como concluído
                </label>
                <div class="row" style="gap:0.5rem;">
                  ${current.isCustom ? `<button type="button" class="btn btn-ghost btn-sm" id="cs-del-custom">Excluir Encontro</button>` : ''}
                  <button type="submit" class="btn btn-primary">Salvar Reflexões do Casal</button>
                </div>
              </div>
            </form>
          </article>
        </div>
      `;

      body.querySelectorAll('[data-select-enc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedId = btn.dataset.selectEnc;
          render();
        });
      });

      body.querySelector('#cs-entry-form').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        await dbPut('coupleEntries', {
          ...currentSaved,
          id: current.id,
          isCustom: !!current.isCustom,
          month: current.month || 'Encontro Livre',
          title: current.title,
          reference: current.reference || '',
          theme: current.theme || '',
          erickNotes: String(fd.get('erickNotes') || '').trim(),
          thaisNotes: String(fd.get('thaisNotes') || '').trim(),
          coupleDecision: String(fd.get('coupleDecision') || '').trim(),
          completed: fd.get('completed') === 'on',
          completedAt: fd.get('completed') === 'on' ? (currentSaved.completedAt || new Date().toISOString()) : null
        });
        showToast('Reflexões de Érick & Thaís salvas!');
        render();
      });

      const delBtn = body.querySelector('#cs-del-custom');
      if (delBtn) {
        delBtn.addEventListener('click', async () => {
          await dbDelete('coupleEntries', current.id);
          selectedId = encounters[0]?.id || null;
          showToast('Encontro excluído.');
          render();
        });
      }

      body.querySelector('#cs-export-one').addEventListener('click', () => {
        const md = [
          `# Érick & Thaís — ${current.title}`,
          `- **Período:** ${current.month || 'Encontro Livre'}`,
          `- **Passagem:** ${current.reference || '—'}`,
          `- **Status:** ${currentSaved.completed ? 'Concluído' : 'Em andamento'}`,
          '',
          '## Reflexões de Érick',
          currentSaved.erickNotes || '_Ainda não preenchido._',
          '',
          '## Reflexões de Thaís',
          currentSaved.thaisNotes || '_Ainda não preenchido._',
          '',
          '## Decisão Prática & Gratidão',
          currentSaved.coupleDecision || '_Ainda não preenchido._',
          ''
        ].join('\n');
        downloadTextFile(`erick-thais-${current.id}.md`, md, 'text/markdown');
        showToast('Resumo do encontro exportado.');
      });
    } else if (activeTab === 'prayers') {
      const sorted = [...prayers].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      body.innerHTML = `
        <form id="cs-prayer-form" class="card stack" style="margin-bottom:1rem;">
          <h3 class="card-title">Novo Pedido de Oração do Lar</h3>
          <div class="grid-2">
            <label class="field">
              <span>Pedido / Motivo de Oração</span>
              <input name="title" required placeholder="Ex.: Sabedoria para decisão familiar, saúde, trabalho..." />
            </label>
            <label class="field">
              <span>Registrado por</span>
              <select name="author">
                <option value="Érick & Thaís">Érick &amp; Thaís</option>
                <option value="Érick">Érick</option>
                <option value="Thaís">Thaís</option>
              </select>
            </label>
          </div>
          <label class="field">
            <span>Detalhes / Versículo de Apoio (opcional)</span>
            <textarea name="notes" rows="2" placeholder="Ex.: Fp 4.6–7 — entregando ao Senhor com ações de graças..."></textarea>
          </label>
          <div class="row">
            <button type="submit" class="btn btn-primary btn-sm">Adicionar ao Mural</button>
          </div>
        </form>

        <div class="stack">
          ${sorted.length === 0 ? `
            <div class="card text-muted">Nenhum pedido registrado ainda. Adicionem o primeiro motivo de oração do lar acima!</div>
          ` : sorted.map((p) => `
            <article class="card">
              <div class="card-header">
                <div>
                  <div class="text-xs text-muted">${esc(p.author || 'Érick & Thaís')} · ${p.createdAt ? formatDateBR(p.createdAt) : ''}</div>
                  <h3 class="card-title" style="margin-top:0.2rem;">${esc(p.title)}</h3>
                </div>
                <span class="badge ${p.status === 'respondida' ? 'badge-green' : 'badge-gold'}">
                  ${p.status === 'respondida' ? 'Respondida' : 'Orando'}
                </span>
              </div>
              ${p.notes ? `<p class="text-sm" style="margin:0.5rem 0;">${esc(p.notes)}</p>` : ''}
              ${p.gratitude ? `<div class="callout callout-note" style="margin:0.5rem 0;"><strong>Gratidão:</strong> ${esc(p.gratitude)}</div>` : ''}
              <div class="row" style="gap:0.5rem; margin-top:0.5rem;">
                <button type="button" class="btn btn-secondary btn-sm" data-toggle-prayer="${esc(p.id)}">
                  ${p.status === 'respondida' ? 'Voltar para Orando' : 'Marcar como Respondida'}
                </button>
                <button type="button" class="btn btn-ghost btn-sm" data-del-prayer="${esc(p.id)}">Excluir</button>
              </div>
            </article>
          `).join('')}
        </div>
      `;

      body.querySelector('#cs-prayer-form').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        await dbPut('couplePrayers', {
          id: uid('cpray'),
          title: String(fd.get('title') || '').trim(),
          author: String(fd.get('author') || 'Érick & Thaís'),
          notes: String(fd.get('notes') || '').trim(),
          status: 'orando',
          gratitude: ''
        });
        showToast('Pedido adicionado ao mural do casal!');
        render();
      });

      body.querySelectorAll('[data-toggle-prayer]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const target = prayers.find((x) => x.id === btn.dataset.togglePrayer);
          if (!target) return;
          const nextStatus = target.status === 'respondida' ? 'orando' : 'respondida';
          let gratitude = target.gratitude || '';
          if (nextStatus === 'respondida' && !gratitude) {
            const input = window.prompt('Quer registrar uma nota breve de gratidão por esta resposta?', '');
            if (input !== null) gratitude = input.trim();
          }
          await dbPut('couplePrayers', { ...target, status: nextStatus, gratitude });
          showToast(nextStatus === 'respondida' ? 'Glória a Deus! Oração marcada como respondida.' : 'Status atualizado.');
          render();
        });
      });

      body.querySelectorAll('[data-del-prayer]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await dbDelete('couplePrayers', btn.dataset.delPrayer);
          showToast('Pedido removido.');
          render();
        });
      });
    } else if (activeTab === 'memories') {
      const completed = savedEntries.filter((e) => e.completed);
      const answered = prayers.filter((p) => p.status === 'respondida');
      body.innerHTML = `
        <div class="grid-2">
          <div class="card stack">
            <h3 class="card-title">Encontros Concluídos (${completed.length})</h3>
            ${completed.length === 0
              ? '<p class="text-sm text-muted">Quando concluírem o primeiro encontro, as memórias e decisões aparecerão aqui.</p>'
              : completed.map((e) => `
                  <div style="padding:0.65rem; border:1px solid var(--border); border-radius:var(--radius-sm);">
                    <div class="text-xs text-muted">${esc(e.month || '')} · ${esc(e.reference || '')}</div>
                    <strong>${esc(e.title)}</strong>
                    ${e.coupleDecision ? `<p class="text-sm text-muted" style="margin:0.3rem 0 0;">${esc(e.coupleDecision)}</p>` : ''}
                  </div>
                `).join('')}
          </div>
          <div class="card stack">
            <h3 class="card-title">Orações Respondidas (${answered.length})</h3>
            ${answered.length === 0
              ? '<p class="text-sm text-muted">As respostas de oração marcadas no Mural aparecerão aqui como memorial de gratidão.</p>'
              : answered.map((p) => `
                  <div style="padding:0.65rem; border:1px solid var(--border); border-radius:var(--radius-sm);">
                    <div class="text-xs text-muted">${esc(p.author || 'Érick & Thaís')}</div>
                    <strong>${esc(p.title)}</strong>
                    ${p.gratitude ? `<p class="text-sm text-muted" style="margin:0.3rem 0 0;">${esc(p.gratitude)}</p>` : ''}
                  </div>
                `).join('')}
          </div>
        </div>
      `;
    }

    container.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render();
      });
    });

    container.querySelector('#cs-new-custom').addEventListener('click', async () => {
      const title = window.prompt('Título do novo encontro de estudo (Érick & Thaís):');
      if (!title || !title.trim()) return;
      const reference = window.prompt('Passagem bíblica (ex.: Sl 23, Rm 12.1–2):', '') || '';
      const id = uid('casal_custom');
      await dbPut('coupleEntries', {
        id,
        isCustom: true,
        month: `Livre · ${formatDateBR(new Date().toISOString())}`,
        title: title.trim(),
        reference: reference.trim(),
        theme: 'Estudo Livre do Casal',
        erickNotes: '',
        thaisNotes: '',
        coupleDecision: '',
        completed: false
      });
      selectedId = id;
      activeTab = 'encounters';
      showToast('Novo encontro livre criado!');
      render();
    });

    container.querySelector('#cs-export-all').addEventListener('click', () => {
      const md = [
        '# Érick & Thaís — Diário de Estudo a Dois (Scriptorium)',
        '',
        '## Encontros Registrados',
        ...allEncounters.map((enc) => {
          const sv = entryMap.get(enc.id) || {};
          return [
            `### ${enc.month || 'Encontro'}: ${enc.title} (${enc.reference || '—'})`,
            `- **Concluído:** ${sv.completed ? 'Sim' : 'Não'}`,
            `- **Érick:** ${sv.erickNotes || '—'}`,
            `- **Thaís:** ${sv.thaisNotes || '—'}`,
            `- **Decisão & Gratidão:** ${sv.coupleDecision || '—'}`,
            ''
          ].join('\n');
        }),
        '## Mural de Orações do Lar',
        ...prayers.map((p) => `- [${p.status === 'respondida' ? 'x' : ' '}] **${p.title}** (${p.author || 'Casal'})${p.gratitude ? ` — _Gratidão: ${p.gratitude}_` : ''}`)
      ].join('\n');
      downloadTextFile('erick-e-thais-estudo-a-dois.md', md, 'text/markdown');
      showToast('Diário do casal exportado em Markdown!');
    });
  }

  await render();
}
