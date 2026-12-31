// Módulos 15, 16, 17 e 18 — Questões Discursivas, Memorização, Dúvidas Interpretativas e Diário Espiritual
import { dbGetAll, dbPut, dbDelete } from '../core/db.js';
import { uid, esc, formatDateBR, showToast } from '../core/utils.js';

export async function renderActiveLearning(container, ctx) {
  let tab = 'doubts'; // 'doubts' | 'discursive' | 'memorization' | 'journal'

  async function render() {
    const [doubts, discursive, memorizations, journal] = await Promise.all([
      dbGetAll('doubts'),
      dbGetAll('discursiveQuestions'),
      dbGetAll('memorizations'),
      dbGetAll('spiritualJournal')
    ]);

    container.innerHTML = `
      <section class="page-header">
        <div>
          <div class="page-eyebrow">Módulos 15, 16, 17 e 18 · Elaboração &amp; Piedade</div>
          <h1>Dúvidas, Discursivas, Memorização &amp; Diário</h1>
          <p class="page-lead">
            Aprofunde a compreensão pela escrita discursiva, guarde a Palavra na memória, registre dúvidas interpretativas com honestidade intelectual e cultive aplicação espiritual concreta.
          </p>
        </div>
      </section>

      <div class="tabs">
        <button type="button" class="tab-btn ${tab === 'doubts' ? 'active' : ''}" data-tab="doubts">
          Dúvidas Interpretativas (${doubts.length})
        </button>
        <button type="button" class="tab-btn ${tab === 'discursive' ? 'active' : ''}" data-tab="discursive">
          Questões Discursivas (${discursive.length})
        </button>
        <button type="button" class="tab-btn ${tab === 'memorization' ? 'active' : ''}" data-tab="memorization">
          Memorização Bíblica (${memorizations.length})
        </button>
        <button type="button" class="tab-btn ${tab === 'journal' ? 'active' : ''}" data-tab="journal">
          Diário Espiritual (${journal.length})
        </button>
      </div>

      <div id="active-panel"></div>
    `;

    const panel = container.querySelector('#active-panel');

    if (tab === 'doubts') {
      panel.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <form id="doubt-form" class="card">
            <div class="card-header"><h2>Registrar Dúvida Interpretativa</h2></div>
            <div class="field">
              <label for="d-ref">Referência ou questão</label>
              <input id="d-ref" type="text" required placeholder="Ex.: Hb 6.4–6 ou 1Pe 3.19" />
            </div>
            <div class="field">
              <label for="d-q">Formulação precisa da dúvida</label>
              <textarea id="d-q" rows="3" required placeholder="Qual é exatamente a tensão textual, histórica ou teológica?"></textarea>
            </div>
            <div class="field">
              <label for="d-persp">Perspectivas conhecidas e fontes a investigar</label>
              <textarea id="d-persp" rows="3" placeholder="Ex.: Leitura reformada clássica vs. outras tradições; comentários a consultar."></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Salvar dúvida</button>
          </form>

          <div class="stack">
            ${doubts.length ? doubts.map((d) => `
              <article class="card" data-id="${esc(d.id)}">
                <div class="row-between" style="margin-bottom:0.4rem;">
                  <strong>${esc(d.reference)}</strong>
                  <span class="badge ${d.status === 'resolvida' ? 'badge-application' : 'badge-confessional'}">${esc(d.status)}</span>
                </div>
                <p class="reading-text" style="font-size:0.95rem;">${esc(d.question)}</p>
                ${d.perspectives ? `<p class="field-hint"><strong>Perspectivas:</strong> ${esc(d.perspectives)}</p>` : ''}
                <div class="row" style="margin-top:0.5rem;">
                  <button type="button" class="btn btn-sm toggle-doubt-btn">
                    ${d.status === 'resolvida' ? 'Reabrir' : 'Marcar como resolvida'}
                  </button>
                  <button type="button" class="btn btn-sm btn-danger del-item-btn">Excluir</button>
                </div>
              </article>
            `).join('') : `<div class="empty-state"><h3>Nenhuma dúvida registrada</h3><p>Registrar perguntas difíceis sem pressa é sinal de maturidade exegética.</p></div>`}
          </div>
        </div>
      `;

      panel.querySelector('#doubt-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await dbPut('doubts', {
          id: uid('dbt'),
          reference: panel.querySelector('#d-ref').value.trim(),
          question: panel.querySelector('#d-q').value.trim(),
          perspectives: panel.querySelector('#d-persp').value.trim(),
          status: 'aberta'
        });
        showToast('Dúvida interpretativa registrada.');
        render();
      });

      panel.querySelectorAll('.toggle-doubt-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.closest('[data-id]').dataset.id;
          const item = doubts.find((x) => x.id === id);
          item.status = item.status === 'resolvida' ? 'aberta' : 'resolvida';
          await dbPut('doubts', item);
          render();
        });
      });

      panel.querySelectorAll('.del-item-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await dbDelete('doubts', btn.closest('[data-id]').dataset.id);
          render();
        });
      });
    } else if (tab === 'discursive') {
      panel.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <form id="disc-form" class="card">
            <div class="card-header"><h2>Nova Questão Discursiva</h2></div>
            <div class="field">
              <label for="q-ref">Livro ou tema</label>
              <input id="q-ref" type="text" placeholder="Ex.: Teologia da Aliança / Gênesis 15" />
            </div>
            <div class="field">
              <label for="q-prompt">Pergunta discursiva</label>
              <textarea id="q-prompt" rows="3" required placeholder="Formule uma questão que exija síntese argumentativa…"></textarea>
            </div>
            <div class="field">
              <label for="q-ans">Sua resposta elaborada (sem consulta ou revisada)</label>
              <textarea id="q-ans" rows="6" placeholder="Desenvolva seu argumento passo a passo…"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Salvar questão discursiva</button>
          </form>

          <div class="stack">
            ${discursive.length ? discursive.map((q) => `
              <article class="card" data-id="${esc(q.id)}">
                <div class="row-between" style="margin-bottom:0.4rem;">
                  <span class="badge badge-interpretation">${esc(q.reference || 'Discursiva')}</span>
                  <span class="field-hint">${formatDateBR(q.updatedAt)}</span>
                </div>
                <h3>${esc(q.prompt)}</h3>
                <p class="reading-text" style="font-size:0.94rem; white-space:pre-wrap;">${esc(q.answer || 'Ainda sem resposta redigida.')}</p>
                <button type="button" class="btn btn-sm btn-danger del-item-btn">Excluir</button>
              </article>
            `).join('') : `<div class="empty-state"><h3>Nenhuma questão discursiva</h3><p>Escrever respostas longas consolida o entendimento real.</p></div>`}
          </div>
        </div>
      `;

      panel.querySelector('#disc-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await dbPut('discursiveQuestions', {
          id: uid('dq'),
          reference: panel.querySelector('#q-ref').value.trim(),
          prompt: panel.querySelector('#q-prompt').value.trim(),
          answer: panel.querySelector('#q-ans').value.trim()
        });
        showToast('Questão discursiva salva.');
        render();
      });

      panel.querySelectorAll('.del-item-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await dbDelete('discursiveQuestions', btn.closest('[data-id]').dataset.id);
          render();
        });
      });
    } else if (tab === 'memorization') {
      panel.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <form id="mem-form" class="card">
            <div class="card-header"><h2>Adicionar Passagem para Memorização</h2></div>
            <div class="grid-2">
              <div class="field">
                <label for="m-ref">Referência</label>
                <input id="m-ref" type="text" required placeholder="Ex.: Sl 1.1–6" />
              </div>
              <div class="field">
                <label for="m-trans">Tradução e licença</label>
                <input id="m-trans" type="text" placeholder="Ex.: Almeida 1914 (DP) / uso pessoal" />
              </div>
            </div>
            <div class="field">
              <label for="m-text">Texto bíblico</label>
              <textarea id="m-text" rows="5" required placeholder="Cole o texto exato da passagem a memorizar…"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Salvar passagem</button>
          </form>

          <div class="stack">
            ${memorizations.length ? memorizations.map((m) => `
              <article class="card" data-id="${esc(m.id)}">
                <div class="row-between" style="margin-bottom:0.4rem;">
                  <h3>${esc(m.reference)}</h3>
                  <span class="badge badge-scripture">${esc(m.translation || 'Tradução não informada')}</span>
                </div>
                <p class="reading-text mem-body" style="white-space:pre-wrap;">${esc(m.text)}</p>
                <div class="row">
                  <button type="button" class="btn btn-sm mask-mem-btn">Ocultar palavras (treino)</button>
                  <button type="button" class="btn btn-sm btn-danger del-item-btn">Excluir</button>
                </div>
              </article>
            `).join('') : `<div class="empty-state"><h3>Nenhuma passagem em memorização</h3><p>Adicione passagens-chave e pratique ocultando palavras progressivamente.</p></div>`}
          </div>
        </div>
      `;

      panel.querySelector('#mem-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await dbPut('memorizations', {
          id: uid('mem'),
          reference: panel.querySelector('#m-ref').value.trim(),
          translation: panel.querySelector('#m-trans').value.trim(),
          text: panel.querySelector('#m-text').value.trim()
        });
        showToast('Passagem adicionada à memorização.');
        render();
      });

      panel.querySelectorAll('.mask-mem-btn').forEach((btn) => {
        let masked = false;
        const card = btn.closest('[data-id]');
        const body = card.querySelector('.mem-body');
        const original = body.textContent;
        btn.addEventListener('click', () => {
          masked = !masked;
          if (masked) {
            body.textContent = original.split(/(\s+)/).map((tok, i) => (i % 4 === 0 && tok.trim().length > 2 ? '_____' : tok)).join('');
            btn.textContent = 'Mostrar texto completo';
          } else {
            body.textContent = original;
            btn.textContent = 'Ocultar palavras (treino)';
          }
        });
      });

      panel.querySelectorAll('.del-item-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await dbDelete('memorizations', btn.closest('[data-id]').dataset.id);
          render();
        });
      });
    } else {
      panel.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <form id="j-form" class="card">
            <div class="card-header"><h2>Nova Entrada no Diário Espiritual</h2></div>
            <div class="grid-2">
              <div class="field">
                <label for="j-date">Data</label>
                <input id="j-date" type="date" value="${new Date().toISOString().slice(0, 10)}" />
              </div>
              <div class="field">
                <label for="j-theme">Tema espiritual</label>
                <select id="j-theme">
                  <option value="">— Geral —</option>
                  ${ctx.spiritualThemes.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="field">
              <label for="j-ref">Passagem ou leitura que gerou a reflexão</label>
              <input id="j-ref" type="text" placeholder="Ex.: Sl 131 / Jeremias Burroughs" />
            </div>
            <div class="field">
              <label for="j-refl">Exame de consciência e aplicação pessoal</label>
              <textarea id="j-refl" rows="5" required placeholder="Camada: Aplicação Pessoal. O que este estudo confronta ou consola em sua vida diante de Deus?"></textarea>
            </div>
            <div class="field">
              <label for="j-prayer">Oração ou propósito concreto</label>
              <textarea id="j-prayer" rows="3" placeholder="Registre uma oração breve ou passo prático de obediência…"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Salvar entrada</button>
          </form>

          <div class="stack">
            ${journal.length ? journal.map((j) => `
              <article class="card" data-id="${esc(j.id)}">
                <div class="row-between" style="margin-bottom:0.4rem;">
                  <span class="badge badge-application">Aplicação Pessoal</span>
                  <span class="field-hint">${formatDateBR(j.date)} ${j.reference ? `· ${esc(j.reference)}` : ''}</span>
                </div>
                <p class="reading-text" style="font-size:0.95rem; white-space:pre-wrap;">${esc(j.reflection)}</p>
                ${j.prayer ? `<div class="editorial-quote" style="margin-bottom:0.6rem;">${esc(j.prayer)}</div>` : ''}
                <button type="button" class="btn btn-sm btn-danger del-item-btn">Excluir</button>
              </article>
            `).join('') : `<div class="empty-state"><h3>Diário espiritual em branco</h3><p>Registre aplicações pessoais separadas da exegese técnica.</p></div>`}
          </div>
        </div>
      `;

      panel.querySelector('#j-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await dbPut('spiritualJournal', {
          id: uid('jrn'),
          date: panel.querySelector('#j-date').value,
          themeId: panel.querySelector('#j-theme').value,
          reference: panel.querySelector('#j-ref').value.trim(),
          reflection: panel.querySelector('#j-refl').value.trim(),
          prayer: panel.querySelector('#j-prayer').value.trim()
        });
        showToast('Entrada salva no diário espiritual.');
        render();
      });

      panel.querySelectorAll('.del-item-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await dbDelete('spiritualJournal', btn.closest('[data-id]').dataset.id);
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
