// Módulos 13 e 14 — Revisão Espaçada (SM-2) e Flashcards
import { dbGetAll, dbPut, dbDelete } from '../core/db.js';
import { createCardDefaults, reviewCard, isDue } from '../core/sm2.js';
import { uid, esc, formatDateBR, showToast } from '../core/utils.js';

export async function renderFlashcards(container, ctx) {
  let cards = await dbGetAll('flashcards');
  let mode = 'review'; // 'review' | 'manage'
  let revealAnswer = false;

  function render() {
    const due = cards.filter((c) => isDue(c)).sort((a, b) => (a.nextReview || '').localeCompare(b.nextReview || ''));
    const current = due[0] || null;
    ctx.updateDueBadge(due.length);

    container.innerHTML = `
      <section class="page-header">
        <div>
          <div class="page-eyebrow">Módulos 13 e 14 · Algoritmo SM-2</div>
          <h1>Revisão Espaçada &amp; Flashcards</h1>
          <p class="page-lead">
            Recupere argumentos bíblicos, definições teológicas, termos originais e marcos históricos antes de olhar o verso.
          </p>
        </div>
        <div class="row">
          <span class="badge badge-scripture">${due.length} pendentes hoje</span>
          <span class="badge badge-neutral">${cards.length} no acervo</span>
        </div>
      </section>

      <div class="tabs">
        <button type="button" class="tab-btn ${mode === 'review' ? 'active' : ''}" data-mode="review">
          Sessão de Revisão (${due.length})
        </button>
        <button type="button" class="tab-btn ${mode === 'manage' ? 'active' : ''}" data-mode="manage">
          Criar &amp; Gerenciar Cartões (${cards.length})
        </button>
      </div>

      <div id="fc-panel"></div>
    `;

    const panel = container.querySelector('#fc-panel');

    if (mode === 'review') {
      if (!current) {
        panel.innerHTML = `
          <div class="empty-state">
            <h3>Nenhuma revisão pendente no momento</h3>
            <p>${cards.length ? 'Você concluiu toda a fila programada para hoje.' : 'Crie seus primeiros flashcards a partir das suas leituras e estudos.'}</p>
            <button type="button" id="go-create-card" class="btn btn-primary btn-sm">Criar flashcard</button>
          </div>
        `;
        panel.querySelector('#go-create-card').addEventListener('click', () => {
          mode = 'manage';
          render();
        });
      } else {
        panel.innerHTML = `
          <div class="flashcard-stage">
            <div>
              <div class="row-between" style="margin-bottom:1rem;">
                <span class="badge badge-confessional">${esc(current.deck || 'Geral')}</span>
                <span class="field-hint">
                  ${esc(current.sourceRef || '')} · Repetições: ${current.repetitions || 0} · Intervalo atual: ${current.interval || 0}d
                </span>
              </div>
              <div class="flashcard-face">${esc(current.front)}</div>
              ${revealAnswer ? `
                <div class="flashcard-face flashcard-answer">${esc(current.back)}</div>
              ` : ''}
            </div>

            <div class="row-between">
              ${!revealAnswer ? `
                <button type="button" id="reveal-btn" class="btn btn-primary">Mostrar resposta</button>
              ` : `
                <div class="row" style="width:100%;">
                  <button type="button" class="btn btn-danger rate-btn" data-q="1">1 · Novamente (1d)</button>
                  <button type="button" class="btn rate-btn" data-q="2">2 · Difícil</button>
                  <button type="button" class="btn btn-primary rate-btn" data-q="3">3 · Bom</button>
                  <button type="button" class="btn rate-btn" data-q="4">4 · Fácil</button>
                </div>
              `}
            </div>
          </div>
        `;

        const revBtn = panel.querySelector('#reveal-btn');
        if (revBtn) {
          revBtn.addEventListener('click', () => {
            revealAnswer = true;
            render();
          });
        }

        panel.querySelectorAll('.rate-btn').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const q = Number(btn.dataset.q);
            const updated = reviewCard(current, q);
            await dbPut('flashcards', updated);
            cards = cards.map((c) => (c.id === updated.id ? updated : c));
            revealAnswer = false;
            showToast(`Próxima revisão em ${updated.interval} dia(s).`);
            render();
          });
        });
      }
    } else {
      panel.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <form id="fc-form" class="card">
            <div class="card-header"><h2>Novo Flashcard</h2></div>
            <div class="grid-2">
              <div class="field">
                <label for="fc-deck">Baralho / Área</label>
                <input id="fc-deck" type="text" placeholder="Ex.: Romanos, Patrística, Grego NT" value="Estudo Bíblico" />
              </div>
              <div class="field">
                <label for="fc-ref">Referência ou Fonte</label>
                <input id="fc-ref" type="text" placeholder="Ex.: Rm 5.12–21 ou Conf. Westminster" />
              </div>
            </div>
            <div class="field">
              <label for="fc-front">Frente (Pergunta ou estímulo de recuperação)</label>
              <textarea id="fc-front" rows="3" required placeholder="Escreva uma pergunta clara que exija recuperação ativa…"></textarea>
            </div>
            <div class="field">
              <label for="fc-back">Verso (Resposta concisa e verificável)</label>
              <textarea id="fc-back" rows="4" required placeholder="Resposta objetiva com fonte, se aplicável…"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Salvar flashcard</button>
          </form>

          <div class="stack">
            ${cards.length ? cards.map((c) => `
              <article class="card" data-card-id="${esc(c.id)}">
                <div class="row-between" style="margin-bottom:0.4rem;">
                  <span class="badge badge-neutral">${esc(c.deck || 'Geral')}</span>
                  <span class="field-hint">Próx.: ${formatDateBR(c.nextReview)} · EF ${c.easeFactor || 2.5}</span>
                </div>
                <strong style="display:block; margin-bottom:0.35rem; color:var(--ink);">${esc(c.front)}</strong>
                <p style="font-size:0.88rem; margin-bottom:0.65rem;">${esc(c.back)}</p>
                <button type="button" class="btn btn-sm btn-danger del-card-btn">Excluir</button>
              </article>
            `).join('') : `
              <div class="empty-state">
                <h3>Nenhum flashcard criado</h3>
                <p>Adicione cartões baseados no seu estudo real.</p>
              </div>
            `}
          </div>
        </div>
      `;

      panel.querySelector('#fc-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const card = createCardDefaults({
          id: uid('fc'),
          deck: panel.querySelector('#fc-deck').value.trim() || 'Geral',
          sourceRef: panel.querySelector('#fc-ref').value.trim(),
          front: panel.querySelector('#fc-front').value.trim(),
          back: panel.querySelector('#fc-back').value.trim()
        });
        const saved = await dbPut('flashcards', card);
        cards = [saved, ...cards];
        showToast('Flashcard salvo e agendado para revisão.');
        render();
      });

      panel.querySelectorAll('.del-card-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.closest('[data-card-id]').dataset.cardId;
          await dbDelete('flashcards', id);
          cards = cards.filter((c) => c.id !== id);
          showToast('Flashcard excluído.');
          render();
        });
      });
    }

    container.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.mode;
        revealAnswer = false;
        render();
      });
    });
  }

  render();
}
